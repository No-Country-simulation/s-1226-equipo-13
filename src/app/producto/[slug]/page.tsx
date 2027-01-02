import { ArrowLeft, Factory, Leaf, Package, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AddToCartButton } from "@/app/productos/_components/AddToCartButton";
import { CarbonFootprintBadge } from "@/app/productos/_components/CarbonFootprintBadge";
import MainLayout from "@/components/layout/main-layout";
import { getProductBySlug } from "@/modules/products";
import { getProductImpact } from "@/modules/sustainability";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

const SOURCE_TYPE_LABELS: Record<string, string> = {
  DECLARED: "Declarado por la marca",
  CERTIFIED: "Respaldado documentalmente",
  ESTIMATED: "Estimado",
};

function formatSourceType(sourceType: string | null) {
  if (!sourceType) return null;
  return SOURCE_TYPE_LABELS[sourceType] ?? sourceType;
}

async function loadLiveImpact(slug: string) {
  try {
    return await getProductImpact(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return {
    title: `${product.name} | EcoShop`,
    description: product.description,
  };
}

function MetricCard({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-green-100 bg-green-50/60 p-3">
      <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-green-900/65">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 font-semibold text-green-950">{value}</dd>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-black/5 pb-2 last:border-b-0 last:pb-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-black/45">{label}</dt>
      <dd className="mt-0.5 text-sm text-black/80">{value}</dd>
    </div>
  );
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const liveImpact = await loadLiveImpact(slug);
  const storedImpact = product.impactCalculation;
  const profile = product.environmentalProfile;

  const breakdown = liveImpact
    ? {
        production: liveImpact.productionCo2eKg,
        transport: liveImpact.transportCo2eKg,
        packaging: liveImpact.packagingCo2eKg,
        total: liveImpact.totalCo2eKg,
        formulaVersion: liveImpact.formulaVersion,
      }
    : storedImpact
      ? {
          production: storedImpact.productionCo2eKg,
          transport: storedImpact.transportCo2eKg,
          packaging: storedImpact.packagingCo2eKg,
          total: storedImpact.totalCo2eKg,
          formulaVersion: storedImpact.formulaVersion,
        }
      : null;

  const totalCo2eKg = breakdown ? Number(breakdown.total) : null;
  const profileSourceLabel = formatSourceType(profile?.sourceType ?? null);

  const profileRows = profile
    ? [
        profile.recycledMaterialsPercentage !== null
          ? { label: "Materiales reciclados", value: `${profile.recycledMaterialsPercentage}%` }
          : null,
        profile.originCountry ? { label: "Origen", value: profile.originCountry } : null,
        profile.packagingType ? { label: "Embalaje", value: profile.packagingType } : null,
        profile.transportDistanceKm !== null
          ? { label: "Distancia de transporte", value: `${profile.transportDistanceKm} km` }
          : null,
        profile.waterUsageLiters !== null
          ? { label: "Uso de agua", value: `${profile.waterUsageLiters} L` }
          : null,
        profile.energyUsageKwh !== null
          ? { label: "Uso de energía", value: `${profile.energyUsageKwh} kWh` }
          : null,
        profile.carbonFootprintKg !== null
          ? { label: "Carbono reportado", value: `${profile.carbonFootprintKg} kg CO₂e` }
          : null,
      ].filter((row): row is { label: string; value: string } => row !== null)
    : [];

  return (
    <MainLayout>
      <div className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        <Link
          href="/productos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-green-800 transition-colors hover:text-green-700"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver a productos
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-black/10 bg-white">
            {product.imageUrl ? (
              <Image
                fill
                src={product.imageUrl}
                alt={product.name}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-black/5 text-sm text-black/40">
                Sin imagen
              </div>
            )}
          </div>

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wide text-black/50">
              <span>{product.brand.name}</span>
              <span aria-hidden="true">·</span>
              <Link
                href={`/productos?category=${product.category.slug}`}
                className="text-green-800 underline-offset-4 hover:underline"
              >
                {product.category.name}
              </Link>
            </div>

            <h1 className="mt-2 text-3xl font-extrabold text-black/85 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 leading-relaxed text-black/70">{product.description}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <p className="text-2xl font-bold text-green-800">
                $ {product.price} {product.currency}
              </p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  product.inStock ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                }`}
              >
                {product.inStock ? "En stock" : "Sin stock"}
              </span>
            </div>

            <div className="mt-6">
              <AddToCartButton
                productId={product.id}
                productName={product.name}
                disabled={!product.inStock}
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section
            aria-labelledby="impacto-ambiental"
            className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-green-800">
                  <Leaf className="size-4" aria-hidden="true" />
                  Impacto ambiental
                </p>
                <h2 id="impacto-ambiental" className="mt-1 text-xl font-bold text-black/85">
                  Huella de carbono por unidad
                </h2>
              </div>
              {totalCo2eKg !== null ? <CarbonFootprintBadge totalCo2eKg={totalCo2eKg} /> : null}
            </div>

            {breakdown ? (
              <>
                <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                  <MetricCard
                    icon={<Factory className="size-3.5" aria-hidden="true" />}
                    label="Producción"
                    value={`${breakdown.production} kg CO₂e`}
                  />
                  <MetricCard
                    icon={<Truck className="size-3.5" aria-hidden="true" />}
                    label="Transporte"
                    value={`${breakdown.transport} kg CO₂e`}
                  />
                  <MetricCard
                    icon={<Package className="size-3.5" aria-hidden="true" />}
                    label="Embalaje"
                    value={`${breakdown.packaging} kg CO₂e`}
                  />
                </dl>

                <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-green-900 px-4 py-3 text-white">
                  <span className="text-sm font-medium">Total estimado por unidad</span>
                  <span className="text-lg font-bold">{breakdown.total} kg CO₂e</span>
                </div>

                <div className="mt-4 space-y-1 text-xs text-black/55">
                  <p>
                    Fórmula {breakdown.formulaVersion}: producción + transporte + embalaje. Cálculo
                    determinístico y auditable.
                  </p>
                  {liveImpact ? (
                    <p>
                      Factores aplicados: {liveImpact.factors.production.name} (producción),{" "}
                      {liveImpact.factors.transport.name} (transporte) y{" "}
                      {liveImpact.factors.packaging.name} (embalaje).
                    </p>
                  ) : (
                    <p>Se muestra el último cálculo guardado para este producto.</p>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-black/65">
                Todavía no hay un cálculo de impacto disponible para este producto.
              </p>
            )}
          </section>

          <section
            aria-labelledby="perfil-ambiental"
            className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-green-800">
              Datos ambientales
            </p>
            <h2 id="perfil-ambiental" className="mt-1 text-xl font-bold text-black/85">
              Perfil ambiental
            </h2>

            {profile ? (
              <>
                {profileSourceLabel ? (
                  <p className="mt-2 text-sm text-black/65">
                    Origen de los datos: <strong>{profileSourceLabel}</strong>
                  </p>
                ) : null}

                {profileRows.length > 0 ? (
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    {profileRows.map((row) => (
                      <ProfileRow key={row.label} label={row.label} value={row.value} />
                    ))}
                  </dl>
                ) : (
                  <p className="mt-4 text-sm text-black/65">Sin datos ambientales cargados.</p>
                )}

                {profile.notes ? (
                  <p className="mt-4 rounded-lg bg-black/5 p-3 text-sm text-black/70">
                    {profile.notes}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-4 text-sm text-black/65">
                La marca todavía no cargó el perfil ambiental de este producto.
              </p>
            )}
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
