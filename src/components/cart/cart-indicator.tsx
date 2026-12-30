"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/hooks/use-cart";

export function CartIndicator() {
  const { cart, status } = useCart();

  return (
    <Link
      href="/carrito"
      aria-label={`Carrito: ${cart.totalItems} unidades`}
      className="relative flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
    >
      <ShoppingCart size={20} />
      {status !== "loading" && cart.totalItems > 0 ? (
        <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1 text-xs font-bold text-white">
          {cart.totalItems}
        </span>
      ) : null}
    </Link>
  );
}
