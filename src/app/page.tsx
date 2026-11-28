import { Explorer } from "@/components/Explorer";
import { Sources } from "@/components/Sources";

export default function Home() {
  return (
    <>
      <section className="page-intro">
        <p className="meta">Projects · UN Stats</p>
        <h1 className="page-title">
          Who emits, <em>and who has changed.</em>
        </h1>
        <p className="lede">
          CO₂, energy, renewable electricity, forests and protected areas for every country, from 1990 to now. Pick a measure and drag the
          year.
        </p>
      </section>
      <Explorer />
      <Sources />
    </>
  );
}