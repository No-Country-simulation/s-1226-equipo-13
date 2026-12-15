import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="font-bold text-2xl">404</h1>
      <p className="text-neutral-500">La pagina que buscas no existe.</p>
      <Link href="/" className="rounded-md bg-emerald-600 px-4 py-2 text-white">
        Volver al inicio
      </Link>
    </main>
  );
}
