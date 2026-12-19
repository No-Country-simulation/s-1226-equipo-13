import { getProductBySlug, productSlugSchema } from "@/modules/products";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const validationResult = productSlugSchema.safeParse(slug);

  if (!validationResult.success) {
    return Response.json({ error: "The product slug is invalid." }, { status: 400 });
  }

  try {
    const product = await getProductBySlug(validationResult.data);
    if (!product) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    return Response.json({ data: product });
  } catch (error) {
    console.error("Failed to get product by slug:", error);
    return Response.json({ error: "The product could not be loaded." }, { status: 500 });
  }
}
