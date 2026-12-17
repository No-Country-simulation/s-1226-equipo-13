
import Link from "next/link";
import MainLayout from "@/components/layout/main-layout";
import { ArrowRight, Leaf, Recycle, Sprout } from "lucide-react";

const benefits = [
  {
    icon: Leaf,
    title: "Consumo consciente",
    description:
      "Descubrí alternativas que priorizan el cuidado del medioambiente.",
  },
  {
    icon: Recycle,
    title: "Economía circular",
    description:
      "Conocé marcas que promueven el aprovechamiento responsable de recursos.",
  },
  {
    icon: Sprout,
    title: "Impacto positivo",
    description:
      "Tomá decisiones de compra con mayor información sobre su impacto.",
  },
];

export default function HomePage() {
  return (
    <MainLayout>
      <section className="bg-emerald-50">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-800">
              <Leaf size={16} />
              Un consumo más sostenible
            </span>

            <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight text-emerald-950 md:text-6xl">
              Elegí productos que cuidan nuestro planeta.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-neutral-600 md:text-lg">
              Explorá un marketplace que conecta personas con marcas
              comprometidas con un futuro más sostenible.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/productos"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800"
              >
                Explorar productos
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/sostenibilidad"
                className="rounded-xl border border-emerald-200 px-6 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                Conocé nuestra propuesta
              </Link>
            </div>
          </div>

          <div className="flex min-h-72 items-center justify-center rounded-3xl bg-emerald-100 p-10">
            <div className="text-center">
              <div className="mx-auto flex size-32 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Leaf size={64} />
              </div>
              <p className="mt-6 text-lg font-semibold text-emerald-950">
                Un futuro más verde empieza con tus decisiones.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Nuestra propuesta
          </span>
          <h2 className="mt-3 text-3xl font-bold text-neutral-900">
            Comprar también puede generar un cambio.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-neutral-600">
            EcoShop busca facilitar el acceso a productos y marcas que
            incorporan criterios de sostenibilidad.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="rounded-2xl border border-neutral-200 bg-white p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-5 flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Icon size={25} />
                </div>

                <h3 className="text-lg font-bold text-neutral-900">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-neutral-600">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </MainLayout>
  );
}
