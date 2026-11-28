import type { Metadata } from "next";
import { Newsreader, IBM_Plex_Mono } from "next/font/google";
import { AppNav } from "@/components/AppNav";
import { Header, Footer } from "@/components/chrome";
import { site } from "@/lib/site";
import "./site-base.css";
import "./globals.css";

const serif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.appUrl),
  title: `UN Stats · ${site.name}`,
  description:
    "CO₂ emissions, energy use, renewable electricity, forests and protected areas for every country since 1990: a map, rankings, and side-by-side comparisons.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${mono.variable}`}>
      <body>
        <div className="page">
          <Header />
          <AppNav />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}