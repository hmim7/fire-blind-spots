import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { authorizeReview, decideAnnotation, listPendingAnnotations } from "./review.server";
import type { PendingAnnotation } from "./review-types";

// These functions are reachable without sign-in, so each one checks the review
// passcode on the server before it reads or changes anything.

const passcode = z.string().min(1).max(200);

export type ReviewQueueResult =
  { status: "ok"; items: PendingAnnotation[] } | { status: "wrong" } | { status: "not_configured" };

export type ReviewDecisionResult =
  { status: "ok"; changed: boolean } | { status: "wrong" } | { status: "not_configured" };

export const getReviewQueue = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ passcode }).parse(d))
  .handler(async ({ data }): Promise<ReviewQueueResult> => {
    const check = await authorizeReview(data.passcode);
    if (check !== "ok") return { status: check };
    return { status: "ok", items: await listPendingAnnotations() };
  });

export const reviewAnnotation = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        passcode,
        id: z.string().uuid(),
        decision: z.enum(["approved", "rejected"]),
        reason: z.string().trim().max(500),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<ReviewDecisionResult> => {
    const check = await authorizeReview(data.passcode);
    if (check !== "ok") return { status: check };
    const changed = await decideAnnotation(data.id, data.decision, data.reason || null);
    return { status: "ok", changed };
  });
