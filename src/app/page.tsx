import { ArrowRight, Leaf, Recycle, Sprout } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import MainLayout from "@/components/layout/main-layout";

const benefits = [
  {
    icon: Leaf,
    title: "Consumo consciente",
    description:
      "Descubrí productos pensados para reducir el impacto ambiental sin resignar calidad ni diseño.",
  },
  {
    icon: Recycle,
    title: "Economía circular",
    description:
      "Apoyá marcas que reutilizan materiales, optimizan recursos y promueven un ciclo más responsable.",
  },
  {
    icon: Sprout,
    title: "Impacto positivo",
    description:
      "Cada compra es una decisión informada que impulsa cambios reales en la forma de consumir.",
  },
];

export default function HomePage() {
  return (
    <MainLayout>
      <section className="relative isolate overflow-hidden">
        <div className="hero-bg-parallax absolute inset-x-0 top-[-12%] -z-10 h-[124%]">
          <Image
            src="/images/landingPage/background-movil.jpeg"
            alt="Paisaje natural que representa un futuro más sostenible"
            fill
            sizes="100%"
            className="object-cover object-center md:hidden"
          />
          <Image
            src="/images/landingPage/background.jpeg"
            alt="Paisaje natural que representa un futuro más sostenible"
            fill
            sizes="100%"
            className="hidden object-cover object-center lg:block"
          />
          <Image
            src="/images/landingPage/background-ipad.jpeg"
            alt="Paisaje natural que representa un futuro más sostenible"
            fill
            sizes="100%"
            className="hidden object-cover object-center md:block lg:hidden"
          />
          <div className="absolute inset-0 bg-linear-to-b from-emerald-950/70 via-emerald-950/55 to-emerald-950/75 md:bg-linear-to-r md:from-emerald-950/75 md:via-emerald-950/55 md:to-emerald-900/25" />
        </div>

        <div className="mx-auto flex min-h-[78svh] md:min-h-[52svh] max-w-7xl items-center px-6 py-20 sm:min-h-[82svh] md:py-28">
          <div className="max-w-2xl text-center md:text-start">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-emerald-100/90">
              <span className="h-px w-8 bg-emerald-200/70" aria-hidden="true" />
              EcoShop
            </p>

            <h1 className="text-4xl text-center md:text-start font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
              Elegí productos que cuidan nuestro planeta.
            </h1>

            <p className="mt-2 max-w-xl text-center md:text-start text-base leading-7 text-emerald-50/90 sm:text-lg sm:leading-8">
              Un marketplace que conecta personas con marcas comprometidas con un futuro más
              sostenible. Comprá mejor, con información clara
            </p>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/productos"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 py-3.5 text-base font-semibold text-emerald-950 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Explorar productos
                <ArrowRight size={18} aria-hidden="true" />
              </Link>

              <Link
                href="/sostenibilidad"
                className="inline-flex items-center justify-center rounded-xl border border-white/35 bg-white/5 px-7 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Conocé nuestra propuesta
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-x-8 gap-y-3 text-sm text-emerald-50/80">
              <span className="flex items-center gap-2">
                <Leaf size={16} className="text-emerald-300" aria-hidden="true" />
                Marcas con propósito
              </span>
              <span className="flex items-center gap-2">
                <Recycle size={16} className="text-emerald-300" aria-hidden="true" />
                Consumo responsable
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-[#f6faf7] px-6 py-20 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <p className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
              <span className="h-px w-8 bg-emerald-300" aria-hidden="true" />
              Nuestra propuesta
              <span className="h-px w-8 bg-emerald-300" aria-hidden="true" />
            </p>
            <h2 className="mt-5 text-3xl font-bold tracking-tight text-emerald-950 sm:text-4xl md:text-5xl">
              Comprar también puede generar un cambio.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-neutral-600 sm:text-lg">
              En EcoShop acercamos productos y marcas que incorporan criterios de sostenibilidad,
              para que cada elección sume a un futuro más verde.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <article
                  key={benefit.title}
                  className="group rounded-3xl border border-emerald-100/80 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/5"
                >
                  <div className="flex items-center gap-5">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100 transition group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600">
                      <Icon size={28} aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight text-emerald-950">
                      {benefit.title}
                    </h3>
                  </div>

                  <p className="mt-3 text-base leading-7 text-neutral-600">{benefit.description}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-16 overflow-hidden rounded-3xl bg-emerald-900 px-8 py-10 text-white shadow-xl shadow-emerald-950/10 md:flex md:items-center md:justify-between md:gap-8 md:px-12 md:py-12">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-200">
                Empezá hoy
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Pequeñas decisiones, gran impacto.
              </h3>
              <p className="mt-3 text-base leading-7 text-emerald-100/85">
                Encontrá alternativas responsables para tu día a día y acompañá a marcas que
                trabajan por un consumo más consciente.
              </p>
            </div>
            <Link
              href="/productos"
              className="mt-8 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-emerald-900 transition hover:bg-emerald-50 md:mt-0"
            >
              Ver productos
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes hero-bg-scroll {
          from {
            transform: translateY(0);
          }
          to {
            transform: translateY(14%);
          }
        }

        .hero-bg-parallax {
          animation: hero-bg-scroll linear both;
          animation-timeline: scroll(root block);
          animation-range: 0 90vh;
          will-change: transform;
        }

        @supports not (animation-timeline: scroll(root block)) {
          .hero-bg-parallax {
            animation: none;
          }
        }
      `}</style>
    </MainLayout>
  );
}
