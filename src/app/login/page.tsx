import MainLayout from "@/components/layout/main-layout";
import { LoginForm } from "./_components/LoginForm";

export const metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <MainLayout>
      <section className="mx-auto max-w-7xl px-6 py-16">
        <h1 className="mb-8 text-center text-3xl font-bold text-emerald-950">Tu cuenta EcoShop</h1>
        <LoginForm />
      </section>
    </MainLayout>
  );
}
