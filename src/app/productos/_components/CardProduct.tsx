import Image from "next/image";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import type { getProductList } from "@/modules/products";

import { CarbonFootprintBadge } from "./CarbonFootprintBadge";

type ProductListItem = Awaited<ReturnType<typeof getProductList>>["data"][number];

type CardProductProps = {
  product: ProductListItem;
};

export function CardProduct({ product }: CardProductProps) {
  const totalCo2eKg = product.impactCalculation
    ? Number(product.impactCalculation.totalCo2eKg)
    : null;

  return (
    <li className="flex h-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
      <div className="relative">
        {product.imageUrl ? (
          <Image
            width={700}
            height={700}
            src={product.imageUrl}
            alt={product.name}
            className="h-52 w-full object-cover"
            loading="eager"
          />
        ) : (
          <div className="flex h-52 w-full items-center justify-center bg-black/5 text-sm text-black/40">
            Sin imagen
          </div>
        )}

        {totalCo2eKg !== null ? (
          <div className="absolute right-2 bottom-2">
            <CarbonFootprintBadge totalCo2eKg={totalCo2eKg} />
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-black/50">
          {product.brand.name}
        </p>
        <h3 className="mt-1 font-semibold text-black/85">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-black/70">{product.description}</p>

        <p className="mt-3 font-semibold text-green-800">
          ${product.price} {product.currency}
        </p>

        <div className="mt-4 flex justify-end w-full gap-2">
          <Link
            href={`/productos/${product.slug}`}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Ver detalles
          </Link>
          <Button size="lg" type="button">
            Comprar
          </Button>
        </div>
      </div>
    </li>
  );
}
