export const GUEST_CART_STORAGE_KEY = "ecoshop:guest-cart";
export const GUEST_CART_VERSION = 1;

const MAX_ITEMS = 50;
const MAX_QUANTITY = 1_000_000;
const PRODUCT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

export type GuestCartItem = {
  productId: string;
  quantity: number;
};

export type GuestCart = {
  version: number;
  items: GuestCartItem[];
  updatedAt: string;
};

export function createEmptyGuestCart(now = new Date().toISOString()): GuestCart {
  return { version: GUEST_CART_VERSION, items: [], updatedAt: now };
}

function isGuestCartItem(value: unknown): value is GuestCartItem {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.productId === "string" &&
    PRODUCT_ID_PATTERN.test(candidate.productId) &&
    typeof candidate.quantity === "number" &&
    Number.isInteger(candidate.quantity) &&
    candidate.quantity > 0 &&
    candidate.quantity <= MAX_QUANTITY
  );
}

function normalizeItems(items: GuestCartItem[]): GuestCartItem[] {
  const quantities = new Map<string, number>();
  for (const item of items) {
    const next = (quantities.get(item.productId) ?? 0) + item.quantity;
    quantities.set(item.productId, Math.min(next, MAX_QUANTITY));
  }
  return [...quantities.entries()]
    .slice(0, MAX_ITEMS)
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((left, right) => left.productId.localeCompare(right.productId));
}

export function parseGuestCart(raw: string): GuestCart {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return createEmptyGuestCart();

    const candidate = parsed as Record<string, unknown>;
    if (candidate.version !== GUEST_CART_VERSION || !Array.isArray(candidate.items)) {
      return createEmptyGuestCart();
    }

    const validItems = candidate.items.filter(isGuestCartItem);
    const updatedAt =
      typeof candidate.updatedAt === "string" && !Number.isNaN(Date.parse(candidate.updatedAt))
        ? candidate.updatedAt
        : new Date().toISOString();

    return {
      version: GUEST_CART_VERSION,
      items: normalizeItems(validItems),
      updatedAt,
    };
  } catch {
    return createEmptyGuestCart();
  }
}

export function addGuestItem(
  cart: GuestCart,
  productId: string,
  quantity = 1,
  now = new Date().toISOString(),
): GuestCart {
  if (!PRODUCT_ID_PATTERN.test(productId) || !Number.isInteger(quantity) || quantity <= 0) {
    return cart;
  }

  return {
    version: GUEST_CART_VERSION,
    items: normalizeItems([...cart.items, { productId, quantity }]),
    updatedAt: now,
  };
}

export function setGuestItemQuantity(
  cart: GuestCart,
  productId: string,
  quantity: number,
  now = new Date().toISOString(),
): GuestCart {
  if (!Number.isInteger(quantity) || quantity <= 0 || quantity > MAX_QUANTITY) {
    return cart;
  }

  const items = cart.items.some((item) => item.productId === productId)
    ? cart.items.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    : [...cart.items, { productId, quantity }];

  return {
    version: GUEST_CART_VERSION,
    items: normalizeItems(items),
    updatedAt: now,
  };
}

export function removeGuestItem(
  cart: GuestCart,
  productId: string,
  now = new Date().toISOString(),
): GuestCart {
  return {
    version: GUEST_CART_VERSION,
    items: cart.items.filter((item) => item.productId !== productId),
    updatedAt: now,
  };
}

export function readGuestCart(): GuestCart | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    return raw === null ? createEmptyGuestCart() : parseGuestCart(raw);
  } catch {
    return null;
  }
}

export function writeGuestCart(cart: GuestCart): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  }
}

export function clearGuestCart(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
  } catch {
    return;
  }
}
