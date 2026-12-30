"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

export type SelectFilterOption = {
  label: string;
  value: string;
};

type SelectFilterProps = {
  label: string;
  param: string;
  options: SelectFilterOption[];
  /** Value that represents "no filter" (all). When selected, the param is removed from the URL. */
  allValue?: string;
  allLabel?: string;
  /** Controlled value. When omitted, the value is read from the URL. */
  value?: string;
  className?: string;
  id?: string;
};

export function SelectFilter({
  label,
  param,
  options,
  allValue = "",
  allLabel = "Todos",
  value,
  className,
  id,
}: SelectFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentValue = value ?? searchParams.get(param) ?? allValue;
  const selectId = id ?? `filter-${param}`;

  function handleChange(nextValue: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (nextValue === allValue) {
      params.delete(param);
    } else {
      params.set(param, nextValue);
    }

    // Reset pagination when a filter changes.
    params.set("page", "1");

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className={cn("flex w-full items-center gap-2 sm:w-auto", className)}>
      <label htmlFor={selectId} className="text-sm font-medium text-black/70 whitespace-nowrap">
        {label}
      </label>
      <select
        id={selectId}
        value={currentValue}
        onChange={(event) => handleChange(event.target.value)}
        className={cn(
          "h-9 w-full min-w-0 rounded-full border border-border bg-white px-3 pr-8 text-sm text-black/80 sm:w-auto sm:min-w-44",
          "outline-none transition-colors",
          "hover:border-green-400 focus:border-green-400 focus:ring-2 focus:ring-green-300/40",
          "cursor-pointer appearance-none",
          "bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22none%22%20viewBox%3D%220%200%2024%2024%22%20stroke%3D%22%23555%22%20stroke-width%3D%222%22%3E%3Cpath%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')]",
          "bg-size-[16px_16px] bg-position-[right_0.6rem_center] bg-no-repeat",
        )}
      >
        <option value={allValue}>{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
