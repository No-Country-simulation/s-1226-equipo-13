import { obtenerProductoPorSlug, slugProductoSchema } from "@/modules/products";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resultadoValidacion = slugProductoSchema.safeParse(slug);

  if (!resultadoValidacion.success) {
    return Response.json({ error: "El slug del producto no es válido." }, { status: 400 });
  }

  try {
    const producto = await obtenerProductoPorSlug(resultadoValidacion.data);
    if (!producto) {
      return Response.json({ error: "Producto no encontrado." }, { status: 404 });
    }

    return Response.json({ datos: producto });
  } catch (error) {
    console.error("Error al obtener producto por slug:", error);
    return Response.json({ error: "No se pudo cargar el producto." }, { status: 500 });
  }
}
