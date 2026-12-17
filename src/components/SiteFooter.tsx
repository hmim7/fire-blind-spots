import { useLanguage } from "@/i18n/LanguageProvider";

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-border bg-surface px-4 py-2 text-center text-xs text-muted-foreground">
      {t.footer}
    </footer>
  );
}
