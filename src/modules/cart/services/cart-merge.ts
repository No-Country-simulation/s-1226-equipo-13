export type QuantityEntry = {
  productId: string;
  quantity: number;
};

export function mergeCartQuantities(
  current: QuantityEntry[],
  incoming: QuantityEntry[],
): QuantityEntry[] {
  const quantities = new Map<string, number>();

  for (const item of current) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }
  for (const item of incoming) {
    quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
  }

  return [...quantities.entries()]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((left, right) => left.productId.localeCompare(right.productId));
}
