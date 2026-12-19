import { Leaf } from "lucide-react";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-emerald-100 bg-emerald-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <Link href="/" className="mb-4 flex items-center gap-2">
            <Leaf size={25} />
            <span className="text-xl font-bold">EcoShop</span>
          </Link>
          <p className="max-w-sm text-sm leading-6 text-emerald-100/70">
            Un marketplace para descubrir productos y marcas que apuestan por un consumo más
            consciente y sostenible.
          </p>
        </div>

        <div>
          <h2 className="mb-4 font-semibold">Explorá EcoShop</h2>
          <ul className="space-y-3 text-sm text-emerald-100/70">
            <li>
              <Link href="/productos" className="hover:text-white">
                Productos
              </Link>
            </li>
            <li>
              <Link href="/marcas" className="hover:text-white">
                Marcas
              </Link>
            </li>
            <li>
              <Link href="/sostenibilidad" className="hover:text-white">
                Sostenibilidad
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-semibold">Nuestra propuesta</h2>
          <p className="text-sm leading-6 text-emerald-100/70">
            Conectamos consumidores con alternativas de compra que consideran su impacto ambiental.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs text-emerald-100/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EcoShop. Todos los derechos reservados.</p>
          <p>Comprá mejor. Consumí conscientemente.</p>
        </div>
      </div>
    </footer>
  );
}
