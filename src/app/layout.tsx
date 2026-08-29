import type { Metadata } from "next";
import { Archivo, Manrope } from "next/font/google";
import "./scrollcraft.css";
import "./globals.css";

const display = Archivo({ subsets: ["latin"], variable: "--font-display" });
const text = Manrope({ subsets: ["latin"], variable: "--font-text" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kashifalirajper.vercel.app"),
  title: "Kashif Ali | Senior Full Stack & AI Engineer",
  description: "Senior Full Stack and AI Engineer building polished web, mobile, SaaS, and AI products.",
  openGraph: { title: "Kashif Ali | Senior Full Stack & AI Engineer", description: "Ideas into trusted products. Web, mobile, SaaS, and AI.", images: ["/wraplet-cover.png"] },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }], shortcut: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${display.variable} ${text.variable}`}>{children}</body></html>;
}
