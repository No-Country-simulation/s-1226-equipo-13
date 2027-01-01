import { getPrisma } from "@/lib/prisma";

export async function findCategories() {
  return getPrisma().category.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}

export async function findCategoryById(categoryId: string) {
  return getPrisma().category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
}
