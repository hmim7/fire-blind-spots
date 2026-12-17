import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n/LanguageProvider";
import { KNOWLEDGE_COLORS, isKnowledgeType } from "@/lib/annotations";
import { formatDateTime } from "@/lib/format";
import { getReviewQueue, reviewAnnotation } from "@/lib/review.functions";
import type { PendingAnnotation } from "@/lib/review-types";

export const Route = createFileRoute("/review")({
  head: () => ({
    meta: [
      { title: "Review queue | Fire Blind Spots" },
      {
        name: "description",
        content: "Moderation queue for community annotations on Fire Blind Spots.",
      },
      { property: "og:title", content: "Review queue | Fire Blind Spots" },
      {
        property: "og:description",
        content: "Annotations are reviewed before they are published on the map.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReviewPage,
});

function ReviewPage() {
  const { t, lang } = useLanguage();
  const r = t.review;
  const loadQueue = useServerFn(getReviewQueue);
  const decide = useServerFn(reviewAnnotation);

  // The typed passcode stays in memory for this tab only; the server checks it on every call.
  const [typed, setTyped] = useState("");
  const [passcode, setPasscode] = useState<string | null>(null);
  const [items, setItems] = useState<PendingAnnotation[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | null>(null);

  const lock = () => {
    setPasscode(null);
    setItems([]);
    setTyped("");
  };

  const unlock = useMutation({
    mutationFn: (code: string) => loadQueue({ data: { passcode: code } }),
    onSuccess: (result, code) => {
      if (result.status === "ok") {
        setPasscode(code);
        setItems(result.items);
        setProblem(null);
      } else {
        lock();
        setProblem(result.status === "wrong" ? r.wrong : r.notConfigured);
      }
    },
    onError: () => setProblem(r.failure),
  });

  const decision = useMutation({
    mutationFn: (input: { id: string; decision: "approved" | "rejected" }) =>
      decide({
        data: {
          passcode: passcode ?? "",
          id: input.id,
          decision: input.decision,
          reason: reasons[input.id] ?? "",
        },
      }),
    onSuccess: (result, input) => {
      if (result.status !== "ok") {
        lock();
        setProblem(result.status === "wrong" ? r.wrong : r.notConfigured);
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== input.id));
      toast.success(input.decision === "approved" ? r.approved : r.rejected);
    },
    onError: () => toast.error(r.failure),
  });

  const handleUnlock = (event: FormEvent) => {
    event.preventDefault();
    if (typed) unlock.mutate(typed);
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-4xl font-semibold">{r.title}</h1>
      <p className="mt-4 border-l-2 border-amber pl-3 text-sm text-muted-foreground">{r.note}</p>

      {passcode === null ? (
        <form onSubmit={handleUnlock} className="mt-8 max-w-sm space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="review-passcode">{r.passcode}</Label>
            <Input
              id="review-passcode"
              type="password"
              autoComplete="off"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              aria-describedby="review-passcode-hint"
            />
            <p id="review-passcode-hint" className="text-xs text-muted-foreground">
              {r.passcodeHint}
            </p>
          </div>
          {problem && (
            <p role="alert" className="text-sm text-destructive">
              {problem}
            </p>
          )}
          <Button type="submit" disabled={!typed || unlock.isPending}>
            {unlock.isPending ? r.checking : r.unlock}
          </Button>
        </form>
      ) : (
        <section className="mt-8" aria-labelledby="queue-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="queue-title" className="text-2xl font-semibold">
              {r.pending} ({items.length})
            </h2>
            <Button variant="outline" size="sm" onClick={lock}>
              {r.lock}
            </Button>
          </div>

          {items.length === 0 ? (
            <p className="mt-6 text-muted-foreground">{r.empty}</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {items.map((item) => {
                const type = isKnowledgeType(item.knowledgeType) ? item.knowledgeType : null;
                const reasonId = `reason-${item.id}`;
                return (
                  <li key={item.id} className="rounded-lg border border-border bg-card p-4">
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      {type && (
                        <span
                          aria-hidden="true"
                          className="inline-block size-2.5 rounded-full"
                          style={{ backgroundColor: KNOWLEDGE_COLORS[type] }}
                        />
                      )}
                      {type ? t.knowledge[type].label : item.knowledgeType}
                    </p>
                    <h3 className="mt-1 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-foreground/90">
                      {item.description}
                    </p>
                    <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <dt>{r.fire}</dt>
                      <dd>{item.fireId}</dd>
                      <dt>{r.position}</dt>
                      <dd className="tabular-nums">
                        {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
                      </dd>
                      <dt>{t.map.by}</dt>
                      <dd>{item.contributorName ?? t.common.anonymous}</dd>
                      {item.observedAt && (
                        <>
                          <dt>{t.map.observed}</dt>
                          <dd>{formatDateTime(item.observedAt, lang)}</dd>
                        </>
                      )}
                      <dt>{r.submitted}</dt>
                      <dd>{formatDateTime(item.createdAt, lang)}</dd>
                    </dl>
                    <div className="mt-3 space-y-1.5">
                      <Label htmlFor={reasonId}>{r.reason}</Label>
                      <Textarea
                        id={reasonId}
                        rows={2}
                        maxLength={500}
                        value={reasons[item.id] ?? ""}
                        onChange={(e) =>
                          setReasons((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        aria-describedby={`${reasonId}-hint`}
                      />
                      <p id={`${reasonId}-hint`} className="text-xs text-muted-foreground">
                        {r.reasonHint}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        disabled={decision.isPending}
                        onClick={() => decision.mutate({ id: item.id, decision: "approved" })}
                      >
                        {r.approve}
                      </Button>
                      <Button
                        variant="outline"
                        disabled={decision.isPending}
                        onClick={() => decision.mutate({ id: item.id, decision: "rejected" })}
                      >
                        {r.reject}
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
