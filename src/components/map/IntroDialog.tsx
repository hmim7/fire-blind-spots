import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/i18n/LanguageProvider";

interface IntroDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IntroDialog({ open, onOpenChange }: IntroDialogProps) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">{t.intro.title}</DialogTitle>
          <DialogDescription className="sr-only">{t.app.tagline}</DialogDescription>
        </DialogHeader>
        <ol className="space-y-2.5 text-sm leading-relaxed text-foreground">
          {t.intro.lines.map((line, i) => (
            <li key={i} className="flex gap-3">
              <span aria-hidden="true" className="font-serif text-base font-semibold text-ember">
                {i + 1}
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ol>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>{t.intro.dismiss}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
