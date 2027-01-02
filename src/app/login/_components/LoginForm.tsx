"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const result =
        mode === "signin"
          ? await authClient.signIn.email({ email, password })
          : await authClient.signUp.email({ name, email, password });

      if (result.error) {
        setError(result.error.message ?? "No pudimos completar la operación.");
        return;
      }

      router.push("/productos");
      router.refresh();
    } catch {
      setError("Ocurrió un error de conexión. Intentá nuevamente.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
      <div className="mb-6 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
          }}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            mode === "signin"
              ? "bg-emerald-700 text-white"
              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          Iniciar sesión
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            mode === "signup"
              ? "bg-emerald-700 text-white"
              : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          }`}
        >
          Crear cuenta
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {mode === "signup" ? (
          <label className="flex flex-col gap-1 text-sm font-medium text-emerald-950">
            Nombre
            <input
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-lg border border-emerald-200 px-3 py-2 text-base text-neutral-900"
            />
          </label>
        ) : null}

        <label className="flex flex-col gap-1 text-sm font-medium text-emerald-950">
          Correo electrónico
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-lg border border-emerald-200 px-3 py-2 text-base text-neutral-900"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-emerald-950">
          Contraseña
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="rounded-lg border border-emerald-200 px-3 py-2 text-base text-neutral-900"
          />
        </label>

        {error ? (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60"
        >
          {pending ? "Procesando..." : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
        </button>
      </form>
    </div>
  );
}
