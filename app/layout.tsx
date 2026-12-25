import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jelly's | Coffee & Tea Recipes",
  description: "Coffee and tea recipes, with foams, creams, and syrups to make them yours.",
  icons: { icon: "/favicon.svg?v=3", shortcut: "/favicon.svg?v=3" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
