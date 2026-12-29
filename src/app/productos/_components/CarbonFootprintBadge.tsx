import { Leaf } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type CarbonImpactLevel = "low" | "medium" | "high";

type CarbonFootprintBadgeProps = {
  totalCo2eKg: number;
  className?: string;
};

const impactConfig: Record<CarbonImpactLevel, { label: string; className: string }> = {
  low: {
    label: "Bajo",
    className: "border-green-200 bg-green-100 text-green-800",
  },
  medium: {
    label: "Medio",
    className: "border-amber-200 bg-amber-100 text-amber-800",
  },
  high: {
    label: "Alto",
    className: "border-red-200 bg-red-100 text-red-800",
  },
};

export function getCarbonImpactLevel(totalCo2eKg: number): CarbonImpactLevel {
  if (totalCo2eKg <= 0.5) return "low";
  if (totalCo2eKg <= 2) return "medium";
  return "high";
}

export function CarbonFootprintBadge({ totalCo2eKg, className }: CarbonFootprintBadgeProps) {
  const level = getCarbonImpactLevel(totalCo2eKg);
  const config = impactConfig[level];

  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1 px-2 py-3 text-[11px] font-semibold shadow-sm",
        config.className,
        className,
      )}
    >
      <Leaf className="size-3!" />
      <span>{config.label}</span>
      <span className="font-normal opacity-80">{totalCo2eKg.toFixed(2)} kg CO₂e</span>
    </Badge>
  );
}
