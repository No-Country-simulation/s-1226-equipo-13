"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

export function CartView() {
  const {
    cart,
    status,
    isAuthenticated,
    errorMessage,
    syncMessage,
    retrySync,
    update,
    remove,
    clear,
  } = useCart();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function handleUpdate(productId: string, quantity: number) {
    setPendingId(productId);
    await update(productId, quantity);
    setPendingId(null);
  }

  async function handleRemove(productId: string) {
    setPendingId(productId);
    await remove(productId);
    setPendingId(null);
  }

  async function handleClear() {
    setPendingId("clear");
    await clear();
    setPendingId(null);
  }

  if (status === "loading" || status === "syncing") {
    return (
      <p role="status" className="rounded-xl bg-emerald-50 p-6 text-emerald-900">
        {status === "syncing" ? "Sincronizando tu carrito..." : "Cargando carrito..."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {syncMessage ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-900"
        >
          <p>No pudimos sincronizar tu carrito local: {syncMessage}</p>
          <Button type="button" variant="outline" onClick={() => void retrySync()}>
            Reintentar sincronización
          </Button>
        </div>
      ) : null}

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-red-800"
        >
          {errorMessage}
        </p>
      ) : null}

      {cart.items.length === 0 ? (
        <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-emerald-950">Tu carrito está vacío</p>
          <p className="mt-2 text-sm text-neutral-600">
            Explorá el catálogo y agregá productos sostenibles para empezar tu compra.
          </p>
          <Link
            href="/productos"
            className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
          >
            Ver productos
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <ul className="space-y-4">
            {cart.items.map((item) => {
              const disabled = pendingId === item.productId;
              const tooMany = item.quantity > item.availableStock;

              return (
                <li
                  key={item.productId}
                  className="flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-white p-5 sm:flex-row"
                >
                  <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        {item.slug ? (
                          <Link
                            href={`/productos`}
                            className="font-semibold text-emerald-950 hover:underline"
                          >
                            {item.name}
                          </Link>
                        ) : (
                          <p className="font-semibold text-emerald-950">{item.name}</p>
                        )}
                        <p className="text-xs uppercase tracking-wide text-black/50">
                          {item.brandName}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Eliminar ${item.name}`}
                        disabled={disabled}
                        onClick={() => void handleRemove(item.productId)}
                        className="rounded-lg p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <p className="text-sm text-neutral-700">
                      ${item.unitPrice} {item.currency} c/u
                    </p>

                    {!item.sellable ? (
                      <p className="text-sm text-red-700">Producto no disponible</p>
                    ) : tooMany ? (
                      <p className="text-sm text-amber-800">
                        Stock insuficiente: {item.availableStock} unidades disponibles
                      </p>
                    ) : (
                      <p className="text-xs text-emerald-800">Disponibles: {item.availableStock}</p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 rounded-lg border border-emerald-200">
                        <button
                          type="button"
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          disabled={disabled}
                          onClick={() => void handleUpdate(item.productId, item.quantity - 1)}
                          className="flex size-9 items-center justify-center text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="min-w-8 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          disabled={disabled || !item.sellable || tooMany}
                          onClick={() => void handleUpdate(item.productId, item.quantity + 1)}
                          className="flex size-9 items-center justify-center text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <p className="font-semibold text-emerald-900">
                        ${item.lineSubtotal} {item.currency}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="h-fit rounded-2xl border border-emerald-100 bg-white p-6">
            <h2 className="text-lg font-bold text-emerald-950">Resumen</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-600">Unidades</dt>
                <dd className="font-medium">{cart.totalItems}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-600">Total estimado</dt>
                <dd className="font-semibold text-emerald-900">
                  ${cart.totalSubtotal} {cart.currency}
                </dd>
              </div>
              {cart.totalCo2eKg !== null ? (
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Huella CO₂e estimada</dt>
                  <dd className="font-medium text-emerald-800">{cart.totalCo2eKg} kg</dd>
                </div>
              ) : null}
            </dl>

            <Button
              type="button"
              variant="outline"
              disabled={pendingId === "clear"}
              onClick={() => void handleClear()}
              className="mt-6 w-full"
            >
              Vaciar carrito
            </Button>

            {!isAuthenticated ? (
              <Link
                href="/login"
                className="mt-3 block rounded-xl bg-emerald-700 px-6 py-3 text-center font-semibold text-white transition hover:bg-emerald-800"
              >
                Iniciar sesión para continuar
              </Link>
            ) : (
              <Button type="button" disabled title="Checkout próximamente" className="mt-3 w-full">
                Continuar compra
              </Button>
            )}

            <p className="mt-4 text-xs text-neutral-500">
              Precios, disponibilidad e impacto se validan en el servidor al sincronizar y confirmar
              la compra.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
