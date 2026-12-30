import type { Prisma } from "@prisma/client";

type DecimalLike = Prisma.Decimal | string;

export function toScaledInt(value: DecimalLike, scale: number): bigint {
  const raw = value.toString().trim();
  const negative = raw.startsWith("-");
  const unsigned = negative ? raw.slice(1) : raw;
  const [wholePart = "0", fractionPart = ""] = unsigned.split(".");
  const padded = fractionPart.slice(0, scale).padEnd(scale, "0");
  const scaleFactor = 10n ** BigInt(scale);
  const result = BigInt(wholePart) * scaleFactor + BigInt(padded || "0");
  return negative ? -result : result;
}

export function fromScaledInt(value: bigint, scale: number): string {
  const negative = value < 0n;
  const unsigned = negative ? -value : value;
  const scaleFactor = 10n ** BigInt(scale);
  const whole = unsigned / scaleFactor;
  const fraction = (unsigned % scaleFactor).toString().padStart(scale, "0");
  const formatted = scale === 0 ? whole.toString() : `${whole.toString()}.${fraction}`;
  return negative ? `-${formatted}` : formatted;
}

export function multiplyDecimals(value: DecimalLike, scale: number, quantity: number): bigint {
  return toScaledInt(value, scale) * BigInt(quantity);
}

export function sumScaled(values: bigint[]): bigint {
  return values.reduce<bigint>((total, value) => total + value, 0n);
}
