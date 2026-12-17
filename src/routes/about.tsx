import { createFileRoute } from "@tanstack/react-router";

import { useLanguage } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About | Fire Blind Spots" },
      {
        name: "description",
        content:
          "What Fire Blind Spots is, why one wildfire has many sizes, how the observatory works and the principles behind it.",
      },
      { property: "og:title", content: "About Fire Blind Spots" },
      {
        property: "og:description",
        content:
          "A civic-tech and art-science prototype: open source, open data, uncertainty always visible.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

const h2 = "mt-10 text-2xl font-semibold";
const body = "mt-3 leading-relaxed text-foreground/90";

function AboutPage() {
  const { t } = useLanguage();
  const a = t.about;

  return (
    <article className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ember">
        {t.app.tagline}
      </p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{a.title}</h1>
      <p className="mt-5 text-lg leading-relaxed text-foreground/90">{a.what}</p>

      <h2 className={h2}>{a.problemTitle}</h2>
      <p className={body}>{a.problem}</p>

      <h2 className={h2}>{a.howTitle}</h2>
      <p className={body}>{a.how}</p>
      <p className="mt-3 border-l-2 border-amber pl-3 text-sm text-muted-foreground">
        {a.demoNote}
      </p>

      <h2 className={h2}>{a.principlesTitle}</h2>
      <ul className="mt-3 space-y-2">
        {a.principles.map((p) => (
          <li key={p} className="flex gap-3 leading-relaxed">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-ember" />
            {p}
          </li>
        ))}
      </ul>

      <h2 className={h2}>{a.codesignTitle}</h2>
      <p className={body}>{a.codesign}</p>

      <h2 className={h2}>{a.privacyTitle}</h2>
      <p className={body}>{a.privacy}</p>

      <h2 className={h2}>{a.licenseTitle}</h2>
      <p className={body}>{a.license}</p>

      <h2 className={h2}>{a.sourcesTitle}</h2>
      <ul className="mt-3 space-y-1.5">
        {a.sources.map((s) => (
          <li key={s} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-amber" />
            {s}
          </li>
        ))}
      </ul>

      <p className="mt-12 border-t border-border pt-5 text-sm text-muted-foreground">{a.credit}</p>
    </article>
  );
}
