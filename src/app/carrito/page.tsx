import MainLayout from "@/components/layout/main-layout";
import { CartView } from "./_components/CartView";

export const metadata = { title: "Carrito" };

export default function CartPage() {
  return (
    <MainLayout>
      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold text-emerald-950">Tu carrito</h1>
        <CartView />
      </section>
    </MainLayout>
  );
}
