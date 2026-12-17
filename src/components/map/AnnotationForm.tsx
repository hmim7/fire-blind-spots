import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/i18n/LanguageProvider";
import {
  DESCRIPTION_MAX,
  KNOWLEDGE_COLORS,
  KNOWLEDGE_TYPES,
  NAME_MAX,
  TITLE_MAX,
  isKnowledgeType,
  type AnnotationInput,
  type KnowledgeType,
} from "@/lib/annotations";

interface AnnotationFormProps {
  open: boolean;
  fireId: string;
  position: { lat: number; lng: number } | null;
  submitting: boolean;
  failed: boolean;
  onCancel: () => void;
  onSubmit: (input: AnnotationInput) => void;
}

type FieldErrors = Partial<Record<"title" | "description" | "type" | "license", string>>;

export function AnnotationForm({
  open,
  fireId,
  position,
  submitting,
  failed,
  onCancel,
  onSubmit,
}: AnnotationFormProps) {
  const { t } = useLanguage();
  const f = t.form;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<KnowledgeType | "">("");
  const [observedAt, setObservedAt] = useState("");
  const [name, setName] = useState("");
  const [license, setLicense] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!position) return;

    const next: FieldErrors = {};
    if (!title.trim()) next.title = f.errTitle;
    if (!description.trim() || description.trim().length > DESCRIPTION_MAX)
      next.description = f.errDescription;
    if (!type) next.type = f.errType;
    if (!license) next.license = f.errLicense;
    setErrors(next);
    if (Object.keys(next).length > 0 || !type) return;

    const observed = observedAt ? new Date(observedAt) : null;
    onSubmit({
      fireId,
      lat: position.lat,
      lng: position.lng,
      title,
      description,
      knowledgeType: type,
      observedAt: observed && !Number.isNaN(observed.getTime()) ? observed.toISOString() : null,
      contributorName: name.trim() ? name : null,
      licenseAccepted: true,
    });
  };

  const errorText = (id: string, message: string | undefined) =>
    message ? (
      <p id={id} role="alert" className="text-sm text-destructive">
        {message}
      </p>
    ) : null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="max-h-[92dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">{f.title}</DialogTitle>
          <DialogDescription>{f.intro}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {position && (
            <p className="text-xs tabular-nums text-muted-foreground">
              {f.location}: {position.lat.toFixed(4)}, {position.lng.toFixed(4)}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="ann-title">{f.fieldTitle}</Label>
            <Input
              id="ann-title"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "ann-title-error" : undefined}
              required
            />
            {errorText("ann-title-error", errors.title)}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ann-description">{f.description}</Label>
            <Textarea
              id="ann-description"
              value={description}
              maxLength={DESCRIPTION_MAX}
              rows={4}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={
                errors.description
                  ? "ann-description-error ann-description-count"
                  : "ann-description-count"
              }
              required
            />
            <p
              id="ann-description-count"
              className="text-right text-xs tabular-nums text-muted-foreground"
            >
              {description.length} / {DESCRIPTION_MAX}
            </p>
            {errorText("ann-description-error", errors.description)}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">
              {f.knowledgeType} <span className="text-muted-foreground">({f.required})</span>
            </legend>
            <RadioGroup
              value={type}
              onValueChange={(v) => setType(isKnowledgeType(v) ? v : "")}
              aria-required="true"
              aria-describedby={errors.type ? "ann-type-error" : undefined}
              className="gap-2"
            >
              {KNOWLEDGE_TYPES.map((k) => (
                <div key={k} className="flex items-center gap-2.5">
                  <RadioGroupItem id={`ann-type-${k}`} value={k} />
                  <Label htmlFor={`ann-type-${k}`} className="flex items-center gap-2 font-normal">
                    <span
                      aria-hidden="true"
                      className="inline-block size-3 rounded-full"
                      style={{ backgroundColor: KNOWLEDGE_COLORS[k] }}
                    />
                    {t.knowledge[k].label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            {errorText("ann-type-error", errors.type)}
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="ann-observed">{f.observedAt}</Label>
            <Input
              id="ann-observed"
              type="datetime-local"
              value={observedAt}
              onChange={(e) => setObservedAt(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ann-name">{f.name}</Label>
            <Input
              id="ann-name"
              value={name}
              maxLength={NAME_MAX}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
              aria-describedby="ann-name-hint"
            />
            <p id="ann-name-hint" className="text-xs text-muted-foreground">
              {f.nameHint}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="ann-license"
                checked={license}
                onCheckedChange={(v) => setLicense(v === true)}
                aria-describedby={errors.license ? "ann-license-error" : undefined}
                className="mt-0.5 size-5"
              />
              <Label htmlFor="ann-license" className="font-normal leading-snug">
                {f.license}
              </Label>
            </div>
            {errorText("ann-license-error", errors.license)}
          </div>

          {failed && (
            <p role="alert" className="text-sm text-destructive">
              {f.failure}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onCancel}>
              {t.common.cancel}
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? f.submitting : f.submit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
