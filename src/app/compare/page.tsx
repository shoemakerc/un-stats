import type { Metadata } from "next";
import { Suspense } from "react";
import { Compare, MAX_COMPARED } from "@/components/Compare";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: `Compare · UN Stats · ${site.name}` };

export default function ComparePage() {
  return (
    <>
      <section className="page-intro">
        <p className="meta">UN Stats · Compare</p>
        <h1 className="page-title">Side by side.</h1>
        <p className="lede">
          Up to {MAX_COMPARED} countries on one chart. The address bar keeps your selection, so the link is the
          comparison.
        </p>
      </section>
      {/* The selection is read from the query string, which only exists in the browser. */}
      <Suspense fallback={<p className="note">Loading…</p>}>
        <Compare />
      </Suspense>
    </>
  );
}