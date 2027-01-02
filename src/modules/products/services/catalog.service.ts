import { findActiveBrands } from "../repositories/brand.repository";
import { findCategories } from "../repositories/category.repository";
import { findActiveProductBySlug, findProducts } from "../repositories/product.repository";
import type { CatalogFilters } from "../schemas/catalog.schema";

function decimalToString(value: { toFixed: (digits: number) => string } | null, digits: number) {
  return value === null ? null : value.toFixed(digits);
}

function serializeProduct(
  product: NonNullable<Awaited<ReturnType<typeof findActiveProductBySlug>>>,
) {
  const impactCalculation = product.impactCalculations[0] ?? null;
  const environmentalProfile = product.environmentalProfile;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: product.price.toFixed(2),
    currency: product.currency,
    imageUrl: product.imageUrl,
    createdAt: product.createdAt.toISOString(),
    brand: product.brand,
    category: product.category,
    inStock: product.inventory ? product.inventory.quantity > product.inventory.reserved : false,
    environmentalProfile: environmentalProfile
      ? {
          recycledMaterialsPercentage: decimalToString(environmentalProfile.recycledMaterials, 2),
          originCountry: environmentalProfile.originCountry,
          carbonFootprintKg: decimalToString(environmentalProfile.carbonFootprintKg, 3),
          waterUsageLiters: decimalToString(environmentalProfile.waterUsageLiters, 2),
          energyUsageKwh: decimalToString(environmentalProfile.energyUsageKwh, 2),
          packagingType: environmentalProfile.packagingType,
          transportDistanceKm: decimalToString(environmentalProfile.transportDistanceKm, 2),
          sourceType: environmentalProfile.sourceType,
          notes: environmentalProfile.notes,
        }
      : null,
    impactCalculation: impactCalculation
      ? {
          productionCo2eKg: impactCalculation.productionCo2e.toFixed(3),
          transportCo2eKg: impactCalculation.transportCo2e.toFixed(3),
          packagingCo2eKg: impactCalculation.packagingCo2e.toFixed(3),
          totalCo2eKg: impactCalculation.totalCo2e.toFixed(3),
          formulaVersion: impactCalculation.formulaVersion,
          calculatedAt: impactCalculation.calculatedAt.toISOString(),
        }
      : null,
  };
}

export async function getProductList(filters: CatalogFilters) {
  const result = await findProducts(filters);

  return {
    data: result.products.map(serializeProduct),
    pagination: {
      page: filters.page,
      perPage: result.perPage,
      total: result.total,
      totalPages: Math.ceil(result.total / result.perPage),
    },
    appliedFilters: {
      q: filters.q ?? null,
      category: filters.category ?? null,
      brand: filters.brand ?? null,
      minPrice: filters.minPrice ?? null,
      maxPrice: filters.maxPrice ?? null,
      sort: filters.sort,
    },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await findActiveProductBySlug(slug);
  return product ? serializeProduct(product) : null;
}

export async function getCategories() {
  return findCategories();
}

export async function getBrands() {
  return findActiveBrands();
}
