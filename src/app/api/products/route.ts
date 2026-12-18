import type { NextRequest } from "next/server";
import { filtrosCatalogoSchema, listarProductos } from "@/modules/products";

export async function GET(request: NextRequest) {
  const parametros = Object.fromEntries(request.nextUrl.searchParams.entries());
  const resultadoValidacion = filtrosCatalogoSchema.safeParse(parametros);

  if (!resultadoValidacion.success) {
    return Response.json(
      {
        error: "Los filtros del catálogo no son válidos.",
        detalles: resultadoValidacion.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const resultado = await listarProductos(resultadoValidacion.data);
    return Response.json(resultado);
  } catch (error) {
    console.error("Error al listar productos del catálogo:", error);
    return Response.json({ error: "No se pudo cargar el catálogo." }, { status: 500 });
  }
}
