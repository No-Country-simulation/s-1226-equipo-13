"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

type AddToCartButtonProps = {
  productId: string;
  productName: string;
  disabled?: boolean;
};

export function AddToCartButton({
  productId,
  productName,
  disabled = false,
}: AddToCartButtonProps) {
  const { add } = useCart();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  async function handleAdd() {
    setPending(true);
    setFeedback(null);
    const outcome = await add(productId, 1);
    setPending(false);
    setFeedback({
      ok: outcome.ok,
      message: outcome.ok
        ? `${productName} agregado al carrito`
        : (outcome.message ?? "No se pudo agregar el producto"),
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        size="lg"
        type="button"
        onClick={handleAdd}
        disabled={pending || disabled}
        title={disabled ? "Producto sin stock" : undefined}
      >
        {disabled ? "Sin stock" : pending ? "Agregando..." : "Comprar"}
      </Button>
      {feedback ? (
        <p
          role={feedback.ok ? "status" : "alert"}
          className={`text-right text-xs ${feedback.ok ? "text-emerald-700" : "text-red-700"}`}
        >
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}
