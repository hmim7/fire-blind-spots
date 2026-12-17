import { supabase } from "@/integrations/supabase/client";

import {
  buildAnnotationInsert,
  isKnowledgeType,
  type AnnotationInput,
  type MapAnnotation,
} from "./annotations";

/** Approved annotations for one fire. Access rules return approved rows only. */
export async function fetchApprovedAnnotations(fireId: string): Promise<MapAnnotation[]> {
  const { data, error } = await supabase
    .from("annotations")
    .select(
      "id, fire_id, lat, lng, title, description, knowledge_type, observed_at, contributor_name",
    )
    .eq("fire_id", fireId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .order("id")
    .limit(500);
  if (error) throw error;
  return data.flatMap((row) =>
    isKnowledgeType(row.knowledge_type)
      ? [
          {
            id: row.id,
            fireId: row.fire_id,
            lat: row.lat,
            lng: row.lng,
            title: row.title,
            description: row.description,
            knowledgeType: row.knowledge_type,
            observedAt: row.observed_at,
            contributor: row.contributor_name,
            isExample: false,
          },
        ]
      : [],
  );
}

/** Saves a new annotation. It is stored as pending and stays hidden until approved. */
export async function submitAnnotation(input: AnnotationInput): Promise<void> {
  const row = buildAnnotationInsert(input);
  const { error } = await supabase.from("annotations").insert(row);
  if (error) throw error;
}
