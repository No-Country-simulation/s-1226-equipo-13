"use client";

import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthControl() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  if (isPending) return null;

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        <span className="hidden max-w-28 truncate text-sm font-medium text-emerald-900 lg:inline">
          {session.user.name}
        </span>
        <button
          type="button"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
          onClick={async () => {
            await authClient.signOut();
            router.refresh();
          }}
          className="flex size-10 items-center justify-center rounded-full text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-700"
        >
          <LogOut size={20} />
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      aria-label="Iniciar sesión"
      className="flex size-10 items-center justify-center rounded-full text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-700 sm:flex"
    >
      <UserRound size={20} />
    </Link>
  );
}
