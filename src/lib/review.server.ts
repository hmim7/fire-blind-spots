import { supabaseAdmin } from "@/integrations/supabase/client.server";

import { checkReviewPasscode, type PasscodeCheck } from "./passcode";
import type { PendingAnnotation } from "./review-types";

/** The passcode lives only in the server's secrets; it is never sent to the browser. */
export function authorizeReview(passcode: string): Promise<PasscodeCheck> {
  return checkReviewPasscode(passcode, process.env["REVIEW_PASSCODE"]);
}

export async function listPendingAnnotations(): Promise<PendingAnnotation[]> {
  const { data, error } = await supabaseAdmin
    .from("annotations")
    .select(
      "id, fire_id, lat, lng, title, description, knowledge_type, observed_at, contributor_name, created_at",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .order("id")
    .limit(200);
  if (error) {
    console.error("[review] list failed", error.message);
    throw new Error("Could not load the review queue");
  }
  return data.map((row) => ({
    id: row.id,
    fireId: row.fire_id,
    lat: row.lat,
    lng: row.lng,
    title: row.title,
    description: row.description,
    knowledgeType: row.knowledge_type,
    observedAt: row.observed_at,
    contributorName: row.contributor_name,
    createdAt: row.created_at,
  }));
}

/** Approves or rejects one pending annotation. Returns false when it was already decided. */
export async function decideAnnotation(
  id: string,
  decision: "approved" | "rejected",
  reason: string | null,
): Promise<boolean> {
  const { data, error } = await supabaseAdmin
    .from("annotations")
    .update({ status: decision, review_reason: reason, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("id");
  if (error) {
    console.error("[review] decision failed", error.message);
    throw new Error("Could not save the decision");
  }
  return data.length > 0;
}
