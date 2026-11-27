import type { Metadata } from "next";
import { Rankings } from "@/components/Rankings";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: `Rankings · UN Stats · ${site.name}` };

export default function RankingsPage() {
  return (
    <>
      <section className="page-intro">
        <p className="meta">UN Stats · Rankings</p>
        <h1 className="page-title">Every country, in order.</h1>
        <p className="lede">The newest year most countries report, filtered by region if you like.</p>
      </section>
      <Rankings />
    </>
  );
}