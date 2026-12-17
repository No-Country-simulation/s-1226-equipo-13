
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EcoShop | Marketplace sostenible",
    template: "%s | EcoShop",
  },
  description:
    "Descubrí productos y marcas comprometidas con un consumo más sostenible.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
