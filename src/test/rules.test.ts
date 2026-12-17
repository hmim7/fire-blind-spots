// @vitest-environment node
import { describe, expect, it } from "vitest";

import { getFires } from "@/data/fires";
import { translations } from "@/i18n/translations";
import { buildAnnotationInsert } from "@/lib/annotations";
import { barPercent, formatArea, formatDate } from "@/lib/format";
import { checkReviewPasscode } from "@/lib/passcode";

const en = { toBeAdded: translations.en.common.toBeAdded, over: translations.en.common.over };

const validInput = {
  fireId: "evros-2023",
  lat: 41,
  lng: 26,
  title: "Spot fire",
  description: "Seen from the ridge.",
  knowledgeType: "lived",
  observedAt: null,
  contributorName: "",
  licenseAccepted: true,
};

describe("never invent statistics", () => {
  it("shows an unknown area as 'to be added'", () => {
    expect(formatArea(null, null, "en", en)).toBe("to be added");
    expect(formatDate(null, "en", en.toBeAdded)).toBe("to be added");
    expect(barPercent(null, 96610)).toBe(0);
  });

  it("uses the reported Evros 2023 figures", async () => {
    const { fires } = await getFires();
    const evros = fires.find((f) => f.id === "evros-2023");
    const area = (id: string) => {
      const m = evros?.measurements.find((x) => x.sourceId === id);
      return m ? formatArea(m.areaHa, m.areaQualifier, "en", en) : undefined;
    };
    expect(area("copernicus-ems")).toBe("over 81,000 ha");
    expect(area("oecd")).toBe("93,880 ha");
    expect(area("effis")).toBe("96,610 ha");
    expect(area("firehub")).toBe("to be added");
    expect(area("fire-service")).toBe("to be added");
  });

  it("leaves every North Evia 2021 area unknown", async () => {
    const { fires } = await getFires();
    const evia = fires.find((f) => f.id === "north-evia-2021");
    expect(evia?.measurements.length).toBeGreaterThan(0);
    expect(evia?.measurements.every((m) => m.areaHa === null)).toBe(true);
  });

  it("keeps OECD as a report with no map layer", async () => {
    const { sources, fires } = await getFires();
    expect(sources.find((s) => s.id === "oecd")?.hasMapLayer).toBe(false);
    const oecd = fires.flatMap((f) => f.measurements).filter((m) => m.sourceId === "oecd");
    expect(oecd).toHaveLength(1);
    expect(oecd[0]?.geometry).toBeNull();
  });
});

describe("annotation rules", () => {
  it("never lets a contributor set the status, so new annotations start pending", () => {
    const row = buildAnnotationInsert({ ...validInput, status: "approved" });
    expect(row).not.toHaveProperty("status");
    expect(row.contributor_name).toBeNull();
  });

  it("requires agreement to CC BY 4.0", () => {
    expect(() => buildAnnotationInsert({ ...validInput, licenseAccepted: false })).toThrow();
  });

  it("limits the description to 500 characters", () => {
    expect(() => buildAnnotationInsert({ ...validInput, description: "a".repeat(501) })).toThrow();
    expect(
      buildAnnotationInsert({ ...validInput, description: "a".repeat(500) }).description,
    ).toHaveLength(500);
  });

  it("requires one of the four knowledge types", () => {
    expect(() => buildAnnotationInsert({ ...validInput, knowledgeType: "rumour" })).toThrow();
  });
});

describe("review passcode", () => {
  it("opens the queue only for the configured passcode", async () => {
    expect(await checkReviewPasscode("ember-42", "ember-42")).toBe("ok");
    expect(await checkReviewPasscode("ember-43", "ember-42")).toBe("wrong");
    expect(await checkReviewPasscode("", "ember-42")).toBe("wrong");
  });

  it("opens for nobody while no passcode is configured", async () => {
    expect(await checkReviewPasscode("anything", undefined)).toBe("not_configured");
    expect(await checkReviewPasscode("", "")).toBe("not_configured");
  });
});
