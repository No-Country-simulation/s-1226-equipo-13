"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ProductsTabsProps = {
  activeTab: string;
  filters?: React.ReactNode;
  children: React.ReactNode;
};

const tabStyle =
  "border border-border cursor-pointer rounded-full px-4 py-5 text-md " +
  "data-active:bg-green-300 data-active:text-green-950 data-active:border-green-400 " +
  "dark:data-active:bg-green-300 dark:data-active:text-green-950";

export function ProductsTabs({ activeTab, filters, children }: ProductsTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleTabChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    params.set("page", "1");
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <TabsList className="w-fit gap-2 bg-transparent!">
          <TabsTrigger className={tabStyle} value="all">
            Todo
          </TabsTrigger>
          <TabsTrigger className={tabStyle} value="tshirt">
            Camisetas
          </TabsTrigger>
          <TabsTrigger className={tabStyle} value="pole">
            Polos
          </TabsTrigger>
        </TabsList>
        {filters ? <div className="flex items-center gap-3">{filters}</div> : null}
      </div>
      {children}
    </Tabs>
  );
}
