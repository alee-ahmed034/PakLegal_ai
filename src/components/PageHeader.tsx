import { useLang } from "@/lib/i18n";

export function PageHeader({
  eyebrow,
  titleEn,
  titleUr,
  descEn,
  descUr,
}: {
  eyebrow?: string;
  titleEn: string;
  titleUr: string;
  descEn: string;
  descUr: string;
}) {
  const { t, lang } = useLang();
  const ur = lang === "ur" ? "urdu" : "";

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-12 pb-8 animate-hero-enter">
      <div className="relative overflow-hidden rounded-3xl border border-border/70 glass-surface p-6 sm:p-8 shadow-[var(--shadow-soft)]">
        <div
          className="pointer-events-none absolute -top-20 -end-20 h-52 w-52 rounded-full bg-primary/15 blur-3xl"
          aria-hidden="true"
        />
        {eyebrow && (
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            {eyebrow}
          </div>
        )}
        <h1
          className={`font-display text-3xl sm:text-5xl font-bold tracking-tight text-foreground ${ur}`}
        >
          {t(titleEn, titleUr)}
        </h1>
        <p
          className={`mt-3 text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed ${ur}`}
        >
          {t(descEn, descUr)}
        </p>
      </div>
    </div>
  );
}
