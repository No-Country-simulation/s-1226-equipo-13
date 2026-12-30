import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "EcoShop | Marketplace sostenible",
    template: "%s | EcoShop",
  },
  description: "Nuestros productos y marcas comprometidas con un consumo sostenible.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={cn("font-sans", geist.variable)}>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
