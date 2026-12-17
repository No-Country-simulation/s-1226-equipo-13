
import Link from "next/link";
import { ShoppingCart, Leaf, Search, UserRound } from "lucide-react";

const navigation = [
  { label: "Inicio", href: "/" },
  { label: "Productos", href: "/productos" },
  { label: "Marcas", href: "/marcas" },
  { label: "Sostenibilidad", href: "/sostenibilidad" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Leaf size={23} />
          </span>
          <span className="text-2xl font-bold tracking-tight text-emerald-900">
            EcoShop
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-neutral-600 transition hover:text-emerald-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Buscar"
            className="flex size-10 items-center justify-center rounded-full text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            <Search size={20} />
          </button>

          <button
            type="button"
            aria-label="Mi cuenta"
            className="hidden size-10 items-center justify-center rounded-full text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-700 sm:flex"
          >
            <UserRound size={20} />
          </button>

          <button
            type="button"
            aria-label="Carrito"
            className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition hover:bg-emerald-100"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
