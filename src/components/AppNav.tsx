"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CountryPicker } from "./controls";

const PAGES = [
  { href: "/", label: "Map" },
  { href: "/rankings/", label: "Rankings" },
  { href: "/compare/", label: "Compare" },
  { href: "/since-2016/", label: "Since 2016" },
];

/** The app's own row of pages and the country search, under the site header. */
export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const here = pathname.endsWith("/") ? pathname : `${pathname}/`;

  return (
    <div className="app-nav">
      <nav aria-label="UN Stats">
        {PAGES.map((page) => (
          <Link key={page.href} href={page.href} aria-current={here === page.href ? "page" : undefined}>
            {page.label}
          </Link>
        ))}
      </nav>
      <CountryPicker onPick={(country) => router.push(`/country/${country.iso}/`)} />
    </div>
  );
}
