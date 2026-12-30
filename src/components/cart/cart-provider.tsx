"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { authClient } from "@/lib/auth-client";
import {
  addGuestItem,
  clearGuestCart,
  createEmptyGuestCart,
  GUEST_CART_STORAGE_KEY,
  type GuestCart,
  type GuestCartItem,
  readGuestCart,
  removeGuestItem,
  setGuestItemQuantity,
  writeGuestCart,
} from "@/lib/cart-storage";
import { type CartResponse, EMPTY_CART } from "@/modules/cart/schemas/cart.schema";

type CartStatus = "loading" | "ready" | "syncing" | "error";
type CartOutcome = { ok: boolean; message?: string };

type CartContextValue = {
  cart: CartResponse;
  status: CartStatus;
  isAuthenticated: boolean;
  errorMessage: string | null;
  syncMessage: string | null;
  retrySync: () => Promise<void>;
  add: (productId: string, quantity?: number) => Promise<CartOutcome>;
  update: (productId: string, quantity: number) => Promise<CartOutcome>;
  remove: (productId: string) => Promise<CartOutcome>;
  clear: () => Promise<CartOutcome>;
};

type CartApiError = {
  error?: string;
  details?: { items?: Array<{ productId?: string; requested?: number; available?: number }> };
};

const CartContext = createContext<CartContextValue | null>(null);

async function requestCart(
  url: string,
  init?: RequestInit,
): Promise<
  | { ok: true; data: CartResponse }
  | { ok: false; status: number; error: string; details?: CartApiError["details"] }
> {
  try {
    const response = await fetch(url, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const apiError = (payload ?? {}) as CartApiError;
      return {
        ok: false,
        status: response.status,
        error: apiError.error ?? "Error de conexión. Intentá nuevamente.",
        details: apiError.details,
      };
    }

    return { ok: true, data: (payload as { data: CartResponse }).data };
  } catch {
    return { ok: false, status: 0, error: "Error de conexión. Intentá nuevamente." };
  }
}

function formatStockError(details?: CartApiError["details"]): string {
  const item = details?.items?.[0];
  if (item && typeof item.available === "number") {
    return `Stock insuficiente: hay ${item.available} unidades disponibles.`;
  }
  return "Stock insuficiente para la cantidad solicitada.";
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: authPending } = authClient.useSession();
  const userId = session?.user.id ?? null;

  const [cart, setCart] = useState<CartResponse>(EMPTY_CART);
  const [status, setStatus] = useState<CartStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const previousUserIdRef = useRef<string | null | undefined>(undefined);
  const pendingSyncRef = useRef<{ operationId: string; items: GuestCartItem[] } | null>(null);
  const attemptRef = useRef(0);

  const refreshGuestPreview = useCallback(
    async (items: GuestCartItem[], isStale: () => boolean): Promise<CartResponse | null> => {
      if (items.length === 0) {
        if (!isStale()) {
          setCart(EMPTY_CART);
          setStatus("ready");
        }
        return EMPTY_CART;
      }

      const result = await requestCart("/api/cart/preview", {
        method: "POST",
        body: JSON.stringify({ items }),
      });
      if (isStale()) return null;

      if (result.ok) {
        setCart(result.data);
        setStatus("ready");
        return result.data;
      }

      setStatus("error");
      setErrorMessage(result.error);
      return null;
    },
    [],
  );

  const runSync = useCallback(
    async (items: GuestCartItem[], isStale: () => boolean) => {
      pendingSyncRef.current ??= { operationId: crypto.randomUUID(), items };
      setStatus("syncing");
      setSyncMessage(null);
      setErrorMessage(null);

      const result = await requestCart("/api/cart/sync", {
        method: "POST",
        body: JSON.stringify(pendingSyncRef.current),
      });
      if (isStale()) return;

      if (result.ok) {
        pendingSyncRef.current = null;
        clearGuestCart();
        setCart(result.data);
        setStatus("ready");
        return;
      }

      setStatus("error");
      setSyncMessage(result.status === 409 ? formatStockError(result.details) : result.error);
      await refreshGuestPreview(items, isStale);
    },
    [refreshGuestPreview],
  );

  useEffect(() => {
    if (authPending) return;
    const currentAttempt = ++attemptRef.current;
    const isStale = () => attemptRef.current !== currentAttempt;

    async function initialize() {
      if (userId === null) {
        previousUserIdRef.current = null;
        pendingSyncRef.current = null;
        setSyncMessage(null);
        setErrorMessage(null);
        const local = readGuestCart() ?? createEmptyGuestCart();
        await refreshGuestPreview(local.items, isStale);
        return;
      }

      if (previousUserIdRef.current !== userId) {
        previousUserIdRef.current = userId;
        pendingSyncRef.current = null;
        setCart(EMPTY_CART);
      }

      const local = readGuestCart() ?? createEmptyGuestCart();
      if (local.items.length > 0) {
        await runSync(local.items, isStale);
        return;
      }

      setStatus("loading");
      setSyncMessage(null);
      const result = await requestCart("/api/cart");
      if (isStale()) return;

      if (result.ok) {
        setCart(result.data);
        setStatus("ready");
        setErrorMessage(null);
      } else {
        setStatus("error");
        setErrorMessage(result.error);
      }
    }

    void initialize();
  }, [authPending, userId, refreshGuestPreview, runSync]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    function onStorage(event: StorageEvent) {
      if (event.key !== GUEST_CART_STORAGE_KEY || userId !== null || pendingSyncRef.current) return;
      const local = readGuestCart() ?? createEmptyGuestCart();
      void refreshGuestPreview(local.items, () => false);
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId, refreshGuestPreview]);

  const retrySync = useCallback(async () => {
    const items = pendingSyncRef.current?.items ?? readGuestCart()?.items ?? [];
    await runSync(items, () => false);
  }, [runSync]);

  const applyGuestChange = useCallback(
    async (next: GuestCart, productId?: string): Promise<CartOutcome> => {
      const persisted = writeGuestCart(next);
      if (!persisted) setErrorMessage("No se pudo guardar el carrito en este navegador.");
      else setErrorMessage(null);

      const preview = await refreshGuestPreview(next.items, () => false);

      if (productId && preview) {
        const item = next.items.find((entry) => entry.productId === productId);
        const previewItem = preview.items.find((entry) => entry.productId === productId);
        if (
          item &&
          previewItem &&
          (!previewItem.sellable || item.quantity > previewItem.availableStock)
        ) {
          return {
            ok: false,
            message: `Stock insuficiente: hay ${previewItem.availableStock} unidades disponibles.`,
          };
        }
      }
      return { ok: true };
    },
    [refreshGuestPreview],
  );

  const mutateServer = useCallback(
    async (
      url: string,
      method: "POST" | "PATCH" | "DELETE",
      body?: unknown,
    ): Promise<CartOutcome> => {
      const result = await requestCart(url, {
        method,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });

      if (result.ok) {
        setCart(result.data);
        setStatus("ready");
        setErrorMessage(null);
        return { ok: true };
      }

      const message = result.status === 409 ? formatStockError(result.details) : result.error;
      setErrorMessage(message);
      return { ok: false, message };
    },
    [],
  );

  const add = useCallback(
    async (productId: string, quantity = 1): Promise<CartOutcome> => {
      if (pendingSyncRef.current) {
        return { ok: false, message: "Esperá a que termine la sincronización del carrito." };
      }
      if (userId === null) {
        const current = readGuestCart() ?? createEmptyGuestCart();
        return applyGuestChange(addGuestItem(current, productId, quantity), productId);
      }
      return mutateServer("/api/cart/items", "POST", { productId, quantity });
    },
    [userId, applyGuestChange, mutateServer],
  );

  const remove = useCallback(
    async (productId: string): Promise<CartOutcome> => {
      if (pendingSyncRef.current) {
        return { ok: false, message: "Esperá a que termine la sincronización del carrito." };
      }
      if (userId === null) {
        const current = readGuestCart() ?? createEmptyGuestCart();
        return applyGuestChange(removeGuestItem(current, productId));
      }
      return mutateServer(`/api/cart/items/${encodeURIComponent(productId)}`, "DELETE");
    },
    [userId, applyGuestChange, mutateServer],
  );

  const update = useCallback(
    async (productId: string, quantity: number): Promise<CartOutcome> => {
      if (pendingSyncRef.current) {
        return { ok: false, message: "Esperá a que termine la sincronización del carrito." };
      }
      if (quantity <= 0) return remove(productId);
      if (userId === null) {
        const current = readGuestCart() ?? createEmptyGuestCart();
        return applyGuestChange(setGuestItemQuantity(current, productId, quantity), productId);
      }
      return mutateServer(`/api/cart/items/${encodeURIComponent(productId)}`, "PATCH", {
        quantity,
      });
    },
    [userId, applyGuestChange, mutateServer, remove],
  );

  const clear = useCallback(async (): Promise<CartOutcome> => {
    if (pendingSyncRef.current) {
      return { ok: false, message: "Esperá a que termine la sincronización del carrito." };
    }
    if (userId === null) {
      return applyGuestChange(createEmptyGuestCart());
    }
    return mutateServer("/api/cart", "DELETE");
  }, [userId, applyGuestChange, mutateServer]);

  return (
    <CartContext.Provider
      value={{
        cart,
        status,
        isAuthenticated: userId !== null,
        errorMessage,
        syncMessage,
        retrySync,
        add,
        update,
        remove,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
