import type { Metadata, Viewport } from "next";
import { Caladea, Carlito } from "next/font/google";
import "./globals.css";

// Carlito: maandishi ya kawaida, vitufe na fomu
const carlito = Carlito({
  variable: "--font-carlito",
  subsets: ["latin"],
  weight: ["400", "700"],
});

// Caladea: vichwa vya kurasa
const caladea = Caladea({
  variable: "--font-caladea",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "RADHUB",
  description:
    "Notes, past papers and more for radiography students in Tanzania.",
};

// Rangi ya bar ya browser kwenye simu
export const viewport: Viewport = {
  themeColor: "#0b4f6c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${carlito.variable} ${caladea.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}