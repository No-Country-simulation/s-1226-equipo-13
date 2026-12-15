"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="font-bold text-2xl">Algo salio mal</h1>
      <p className="text-neutral-500">Ocurrio un error inesperado.</p>
      <button
        type="button"
        onClick={reset}
        className="rounded-md bg-emerald-600 px-4 py-2 text-white"
      >
        Reintentar
      </button>
    </main>
  );
}
