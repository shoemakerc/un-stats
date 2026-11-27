import { describe, expect, it } from "vitest";
import { editDistance, normalize, searchCountries } from "./search";

const list = [
  { iso: "USA", name: "United States" },
  { iso: "GBR", name: "United Kingdom" },
  { iso: "ARE", name: "United Arab Emirates" },
  { iso: "KOR", name: "South Korea" },
  { iso: "PRK", name: "North Korea" },
  { iso: "RUS", name: "Russia" },
  { iso: "CIV", name: "Cote d'Ivoire" },
  { iso: "FRA", name: "France" },
  { iso: "DEU", name: "Germany" },
  { iso: "NER", name: "Niger" },
  { iso: "NGA", name: "Nigeria" },
];

const first = (q: string) => searchCountries(q, list)[0]?.iso;

describe("normalize", () => {
  it("strips accents, case and punctuation", () => {
    expect(normalize("Côte d'Ivoire")).toBe("cote d ivoire");
  });
});

describe("editDistance", () => {
  it("counts edits", () => {
    expect(editDistance("france", "frnace")).toBe(2);
    expect(editDistance("germany", "germany")).toBe(0);
  });
  it("stops at the cut-off", () => {
    expect(editDistance("a", "abcdefgh", 2)).toBe(3);
  });
});

describe("searchCountries", () => {
  it("matches a prefix", () => {
    expect(first("fra")).toBe("FRA");
  });
  it("puts the exact name ahead of a longer one", () => {
    expect(first("niger")).toBe("NER");
    expect(searchCountries("niger", list).map((c) => c.iso)).toEqual(["NER", "NGA"]);
  });
  it("knows the names the 2016 app special-cased", () => {
    expect(first("US")).toBe("USA");
    expect(first("uk")).toBe("GBR");
    expect(first("Ivory Coast")).toBe("CIV");
    expect(first("russian federation")).toBe("RUS");
  });
  it("matches a word inside the name", () => {
    expect(first("korea")).toBe("KOR");
    expect(first("emirates")).toBe("ARE");
  });
  it("forgives a typo", () => {
    expect(first("germny")).toBe("DEU");
    expect(first("frnace")).toBeUndefined(); // two edits in six letters is too far
    expect(first("untied states")).toBe("USA");
  });
  it("matches an ISO code", () => {
    expect(first("deu")).toBe("DEU");
  });
  it("returns nothing for nothing", () => {
    expect(searchCountries("  ", list)).toEqual([]);
    expect(searchCountries("zzzz", list)).toEqual([]);
  });
});
