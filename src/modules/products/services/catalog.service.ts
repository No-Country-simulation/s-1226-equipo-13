import { buscarProductoActivoPorSlug, buscarProductos } from "../repositories/product.repository";
import type { FiltrosCatalogo } from "../schemas/catalog.schema";

function decimalComoTexto(valor: { toFixed: (digitos: number) => string } | null, digitos: number) {
  return valor === null ? null : valor.toFixed(digitos);
}

function serializarProducto(
  producto: NonNullable<Awaited<ReturnType<typeof buscarProductoActivoPorSlug>>>,
) {
  const calculoImpacto = producto.impactCalculations[0] ?? null;
  const perfil = producto.environmentalProfile;

  return {
    id: producto.id,
    nombre: producto.name,
    slug: producto.slug,
    descripcion: producto.description,
    precio: producto.price.toFixed(2),
    moneda: producto.currency,
    imagenUrl: producto.imageUrl,
    creadoEn: producto.createdAt.toISOString(),
    marca: producto.brand,
    categoria: producto.category,
    disponible: producto.inventory
      ? producto.inventory.quantity > producto.inventory.reserved
      : false,
    perfilAmbiental: perfil
      ? {
          materialesRecicladosPorcentaje: decimalComoTexto(perfil.recycledMaterials, 2),
          paisDeOrigen: perfil.originCountry,
          huellaCarbonoKg: decimalComoTexto(perfil.carbonFootprintKg, 3),
          consumoAguaLitros: decimalComoTexto(perfil.waterUsageLiters, 2),
          consumoEnergiaKwh: decimalComoTexto(perfil.energyUsageKwh, 2),
          tipoEmbalaje: perfil.packagingType,
          distanciaTransporteKm: decimalComoTexto(perfil.transportDistanceKm, 2),
          tipoFuente: perfil.sourceType,
          notas: perfil.notes,
        }
      : null,
    calculoImpacto: calculoImpacto
      ? {
          produccionCo2eKg: calculoImpacto.productionCo2e.toFixed(3),
          transporteCo2eKg: calculoImpacto.transportCo2e.toFixed(3),
          embalajeCo2eKg: calculoImpacto.packagingCo2e.toFixed(3),
          totalCo2eKg: calculoImpacto.totalCo2e.toFixed(3),
          versionFormula: calculoImpacto.formulaVersion,
          calculadoEn: calculoImpacto.calculatedAt.toISOString(),
        }
      : null,
  };
}

export async function listarProductos(filtros: FiltrosCatalogo) {
  const resultado = await buscarProductos(filtros);

  return {
    datos: resultado.productos.map(serializarProducto),
    paginacion: {
      pagina: filtros.pagina,
      porPagina: resultado.porPagina,
      total: resultado.total,
      totalPaginas: Math.ceil(resultado.total / resultado.porPagina),
    },
    filtrosAplicados: {
      q: filtros.q ?? null,
      categoria: filtros.categoria ?? null,
      marca: filtros.marca ?? null,
      precioMinimo: filtros.precioMinimo ?? null,
      precioMaximo: filtros.precioMaximo ?? null,
      orden: filtros.orden,
    },
  };
}

export async function obtenerProductoPorSlug(slug: string) {
  const producto = await buscarProductoActivoPorSlug(slug);
  return producto ? serializarProducto(producto) : null;
}
