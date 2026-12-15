import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoShop",
  description: "Marketplace de comercio electronico sostenible",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
