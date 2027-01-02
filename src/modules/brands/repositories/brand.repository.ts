import { getPrisma } from "@/lib/prisma";

export async function findBrandMembershipByUser(userId: string) {
  return getPrisma().brandMember.findFirst({
    where: { userId },
    select: { brandId: true },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
}

export async function findBrandMembership(brandId: string, userId: string) {
  return getPrisma().brandMember.findUnique({
    where: { brandId_userId: { brandId, userId } },
    select: { id: true },
  });
}

export async function findBrandById(brandId: string) {
  return getPrisma().brand.findUnique({
    where: { id: brandId },
    select: { id: true, name: true, slug: true, isActive: true },
  });
}
