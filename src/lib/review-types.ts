/** A pending annotation as the review queue shows it. */
export interface PendingAnnotation {
  id: string;
  fireId: string;
  lat: number;
  lng: number;
  title: string;
  description: string;
  knowledgeType: string;
  observedAt: string | null;
  contributorName: string | null;
  createdAt: string;
}
