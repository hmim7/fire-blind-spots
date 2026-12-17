import { Link } from "@tanstack/react-router";

import { useLanguage } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { cn } from "@/lib/utils";

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: "en", label: "EN", name: "English" },
  { id: "el", label: "EL", name: "Ελληνικά" },
];

const navLink =
  "rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const navActive = "bg-accent text-foreground";

export function SiteHeader() {
  const { lang, setLang, t } = useLanguage();

  return (
    <header className="border-b border-border bg-surface">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t.app.skip}
      </a>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
        <Link to="/" className="mr-auto flex min-w-0 items-baseline gap-2">
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground">
            Fire <span className="text-ember">Blind Spots</span>
          </span>
        </Link>
        <nav aria-label={t.nav.label} className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
          <Link
            to="/"
            className={navLink}
            activeProps={{ className: navActive }}
            activeOptions={{ exact: true }}
          >
            {t.nav.map}
          </Link>
          <Link to="/review" className={navLink} activeProps={{ className: navActive }}>
            {t.nav.review}
          </Link>
          <Link to="/about" className={navLink} activeProps={{ className: navActive }}>
            {t.nav.about}
          </Link>
        </nav>
        <div
          role="group"
          aria-label={t.nav.language}
          className="flex overflow-hidden rounded-md border border-input"
        >
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              lang={l.id}
              aria-pressed={lang === l.id}
              aria-label={l.name}
              onClick={() => setLang(l.id)}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold tracking-wide transition-colors",
                lang === l.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
