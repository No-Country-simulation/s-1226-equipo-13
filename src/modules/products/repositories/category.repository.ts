import { getPrisma } from "@/lib/prisma";

export async function findCategories() {
  return getPrisma().category.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}
