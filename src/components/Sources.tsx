import { generated, indicatorByKey } from "@/lib/data";
import { Staff } from "./chrome";

/** Where the numbers come from, and who made the original. */
export function Sources() {
  return (
    <section className="sources">
      <Staff label="Sources" />
      <p>
        Figures are from <a href="https://ourworldindata.org/co2-and-greenhouse-gas-emissions">Our World in Data</a>’s
        CO₂ and <a href="https://ourworldindata.org/energy">energy</a> datasets (CC BY), which draw on the Global
        Carbon Project, the Energy Institute and Ember.
        {(indicatorByKey.has("forestpct") || indicatorByKey.has("protland")) && (
          <>
            {" "}
            Forest and protected-area figures are from the{" "}
            <a href="https://data.worldbank.org/">World Bank</a> (CC BY), which takes them from the UN’s Food and
            Agriculture Organization and the World Database on Protected Areas.
          </>
        )}{" "}
        Last refreshed {generated}.
      </p>
      <p>
        The original UN Environmental Statistics app was written in 2016 by Joyce Domogalla, Ian Kapelke and Chris
        Shoemaker for CS 257 at Carleton College.
      </p>
    </section>
  );
}