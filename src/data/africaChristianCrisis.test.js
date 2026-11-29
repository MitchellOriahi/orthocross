import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  AFRICA_AID_MESSAGE,
  AFRICA_AID_PERCENT,
  AFRICA_AID_THRESHOLD,
  AFRICA_CRISIS_COUNTRIES,
  qualifiesForAfricaAid,
} from "./africaChristianCrisis";

describe("Africa Christian aid donation notice", () => {
  test("applies 10% aid threshold at $10 and above", () => {
    expect(AFRICA_AID_PERCENT).toBe(10);
    expect(AFRICA_AID_THRESHOLD).toBe(10);
    expect(AFRICA_AID_MESSAGE).toContain("10%");
    expect(AFRICA_AID_MESSAGE).toContain("$10");
    expect(qualifiesForAfricaAid(0)).toBe(false);
    expect(qualifiesForAfricaAid(9.99)).toBe(false);
    expect(qualifiesForAfricaAid(10)).toBe(true);
    expect(qualifiesForAfricaAid(25)).toBe(true);
  });

  test("lists African countries with unique identifiers and non-empty explanations", () => {
    expect(AFRICA_CRISIS_COUNTRIES.length).toBeGreaterThanOrEqual(8);
    const ids = new Set();
    const names = new Set();
    for (const country of AFRICA_CRISIS_COUNTRIES) {
      expect(country.id.trim().length).toBeGreaterThan(0);
      expect(country.name.trim().length).toBeGreaterThan(0);
      expect(country.summary.trim().length).toBeGreaterThan(40);
      expect(ids.has(country.id)).toBe(false);
      expect(names.has(country.name)).toBe(false);
      ids.add(country.id);
      names.add(country.name);
    }
    expect(names.has("Nigeria")).toBe(true);
    expect(names.has("Democratic Republic of the Congo")).toBe(true);
    expect(names.has("Sudan")).toBe(true);
  });

  test("translates the notice, headings, and all country entries into every locale", () => {
    const i18nDir = join(process.cwd(), "public", "i18n");
    const files = readdirSync(i18nDir).filter((f) => f.endsWith(".json"));
    expect(files.length).toBe(16);

    const requiredKeys = [
      AFRICA_AID_MESSAGE,
      "Learn where Christians face targeted violence in Africa",
      "Targeted Violence Against Christians in Africa",
      "Select a country to read what Christians are facing there.",
      "Based on reporting from Open Doors and Aid to the Church in Need.",
      "Situation facing Christians in this country",
      ...AFRICA_CRISIS_COUNTRIES.flatMap((c) => [c.name, c.summary]),
    ];

    for (const file of files) {
      const dict = JSON.parse(readFileSync(join(i18nDir, file), "utf8"));
      for (const key of requiredKeys) {
        expect(typeof dict[key], `${file} missing key: ${key.slice(0, 48)}`).toBe("string");
        expect(dict[key].trim().length, `${file} empty value for: ${key.slice(0, 48)}`).toBeGreaterThan(0);
      }
    }
  });
});