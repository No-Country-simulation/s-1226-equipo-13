export function formatCategorySlug(slug: string): string {
  const normalized = slug.replace(/-/g, " ").trim();
  if (!normalized) return slug;
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
