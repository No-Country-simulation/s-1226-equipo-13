import { getPrisma } from "@/lib/prisma";

export async function findActiveBrands() {
  return getPrisma().brand.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });
}
