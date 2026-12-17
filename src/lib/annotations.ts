import { z } from "zod";

import type { Localized } from "@/i18n/translations";

export const KNOWLEDGE_TYPES = ["measurement", "lived", "interpretation", "speculation"] as const;
export type KnowledgeType = (typeof KNOWLEDGE_TYPES)[number];

/** Pin colours per knowledge type; the pin letter carries the same meaning without colour. */
export const KNOWLEDGE_COLORS: Record<KnowledgeType, string> = {
  measurement: "#2dd4bf",
  lived: "#f472b6",
  interpretation: "#a78bfa",
  speculation: "#e2e8f0",
};

export const DESCRIPTION_MAX = 500;
export const TITLE_MAX = 120;
export const NAME_MAX = 80;

/** An annotation as the map shows it. */
export interface MapAnnotation {
  id: string;
  fireId: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
  knowledgeType: KnowledgeType;
  observedAt: string | null;
  contributor: string | null;
  isExample: boolean;
}

/** A seed annotation, always flagged as an example. */
export interface ExampleAnnotation {
  id: string;
  fireId: string;
  lat: number;
  lng: number;
  title: Localized;
  description: Localized;
  knowledgeType: KnowledgeType;
  isExample: true;
}

export function isKnowledgeType(value: unknown): value is KnowledgeType {
  return typeof value === "string" && (KNOWLEDGE_TYPES as readonly string[]).includes(value);
}

/** What the contribution form collects. */
export const annotationInputSchema = z.object({
  fireId: z.string().min(1).max(80),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  title: z.string().trim().min(1).max(TITLE_MAX),
  description: z.string().trim().min(1).max(DESCRIPTION_MAX),
  knowledgeType: z.enum(KNOWLEDGE_TYPES),
  /** ISO date-time, or null when the contributor gave none. */
  observedAt: z.string().nullable(),
  /** Empty or null means the contribution is shown as Anonymous. */
  contributorName: z.string().trim().max(NAME_MAX).nullable(),
  /** Publication under CC BY 4.0 must be agreed to. */
  licenseAccepted: z.literal(true),
});

export type AnnotationInput = z.input<typeof annotationInputSchema>;

/**
 * Turns form input into the row a visitor may insert. It deliberately carries no
 * status or review field: the database starts every new annotation as "pending".
 * Throws when the input breaks a rule.
 */
export function buildAnnotationInsert(input: unknown) {
  const v = annotationInputSchema.parse(input);
  return {
    fire_id: v.fireId,
    lat: v.lat,
    lng: v.lng,
    title: v.title,
    description: v.description,
    knowledge_type: v.knowledgeType,
    observed_at: v.observedAt,
    contributor_name: v.contributorName ? v.contributorName : null,
    license_accepted: true as const,
  };
}
