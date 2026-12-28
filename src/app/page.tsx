import type { Metadata } from "next";
import MainLayout from "@/components/layout/main-layout";
import ProductCatalog from "./product-catalog";

export const metadata: Metadata = {
  title: "Productos",
  description:
    "Explorá productos sostenibles de marcas comprometidas con el medioambiente.",
};

export default function ProductsPage() {
  return (
    <MainLayout>
      <ProductCatalog />
    </MainLayout>
  );
}
