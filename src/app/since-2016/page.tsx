import type { Metadata } from "next";
import { SinceTable } from "@/components/SinceTable";
import { Sources } from "@/components/Sources";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: `Since 2016 · UN Stats · ${site.name}` };

export default function SincePage() {
  return (
    <>
      <section className="page-intro">
        <p className="meta">UN Stats · Since 2016</p>
        <h1 className="page-title">
          The class project, <em>ten years on.</em>
        </h1>
        <p className="lede">
          In 2016 this was a web app for a software design class, showing one table of numbers from the United
          Nations. Here are the UN’s figures from then beside today’s.
        </p>
      </section>
      <SinceTable />
      <p className="note">
        Read the changes loosely. The older column is the UN Statistics Division’s figure for the year shown, taken
        from the spreadsheets the class project was built from. Today’s come from other sources that count some
        things differently, so part of each gap is method rather than change. Two differences matter most: today’s
        energy figures count wind, solar and hydro power as the fuel they displace, which raises the totals of
        countries that have a lot of them, and today’s renewable share counts electricity from biomass, which the
        UN’s did not.
      </p>
      <p className="note">
        The app’s own table isn’t used here. Its CO₂ column matched the UN’s, but its energy and renewables columns
        had slipped out of step with the country names in places.
      </p>
      <Sources />
    </>
  );
}