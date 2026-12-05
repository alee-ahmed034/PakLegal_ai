import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, Loader2, Scale, Search, X } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { PageHeader } from "@/components/PageHeader";
import { useLang } from "@/lib/i18n";
import { searchLaw } from "@/lib/ai-functions";
import { copyText } from "@/lib/document-actions";
import { LAWS, type LawId } from "@/lib/rag/laws";
import type { LegalSource, RetrievalResult } from "@/lib/rag/retrieve";

export const Route = createFileRoute("/law")({
  component: Page,
  head: () => ({ meta: [{ title: "Search the Law | PakLegal AI" }] }),
});

const EXAMPLES = [
  { en: "arrest without a warrant", ur: "بغیر وارنٹ گرفتاری" },
  { en: "bail in a non-bailable offence", ur: "ناقابل ضمانت جرم میں ضمانت" },
  { en: "right to education", ur: "تعلیم کا حق" },
  { en: "fake news about someone online", ur: "آن لائن جھوٹی خبر" },
  { en: "Section 489-F PPC", ur: "دفعہ 302" },
];

// Semantic search over the knowledge base, with no AI generation: results are the law itself.
function Page() {
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");
  const [law, setLaw] = useState<LawId | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RetrievalResult | null>(null);
  const [searched, setSearched] = useState("");
  const ur = lang === "ur" ? "urdu" : "";

  // Only the latest search may update the page; a slower earlier one must not overwrite it.
  const latestRequest = useRef(0);

  const run = useCallback(
    async (q: string, lawFilter: LawId | undefined) => {
      if (!q.trim()) return;
      const request = ++latestRequest.current;
      setIsLoading(true);
      try {
        const found = await searchLaw({ data: { query: q.trim(), law: lawFilter } });
        if (request !== latestRequest.current) return;
        setResult(found);
        setSearched(q.trim());
      } catch (err) {
        if (request !== latestRequest.current) return;
        toast.error(err instanceof Error ? err.message : t("An error occurred.", "خرابی آئی۔"));
      } finally {
        if (request === latestRequest.current) setIsLoading(false);
      }
    },
    [t],
  );

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
      active
        ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-xs"
        : "border border-border/70 bg-background/65 text-muted-foreground hover:border-primary/40 hover:text-foreground"
    }`;

  return (
    <PageShell>
      <PageHeader
        eyebrow={t("Direct Statutory Explorer", "براہ راست قانونی تلاش")}
        titleEn="Search the Law"
        titleUr="قانون تلاش کریں"
        descEn="Search the official text of Pakistani laws by meaning, in English or Urdu. No AI writing here: every result is the law itself."
        descUr="پاکستانی قوانین کا سرکاری متن معنی کے لحاظ سے تلاش کریں، اردو یا انگریزی میں۔ یہاں اے آئی کچھ نہیں لکھتا، ہر نتیجہ خود قانون ہے۔"
      />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
        <div className="animate-hero-enter rounded-3xl border border-border/80 glass-surface p-4 sm:p-6 shadow-[var(--shadow-soft)]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(query, law);
            }}
            className="flex items-center gap-2 rounded-2xl border border-input bg-background/85 ps-4 pe-2 py-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all"
          >
            <Search className="h-4 w-4 text-primary shrink-0" />
            <input
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "e.g. arrest without a warrant, or Section 154 CrPC",
                "مثلاً: بغیر وارنٹ گرفتاری، یا دفعہ 154",
              )}
              className="flex-1 min-w-0 bg-transparent py-2 text-base focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("Clear", "صاف کریں")}
                className="shrink-0 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="btn-shimmer shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[image:var(--gradient-primary)] px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50 transition-all"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {t("Search", "تلاش")}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={chip(!law)}
              onClick={() => {
                setLaw(undefined);
                if (searched) run(searched, undefined);
              }}
            >
              {t("All laws", "تمام قوانین")}
            </button>
            {LAWS.map((l) => (
              <button
                key={l.id}
                type="button"
                className={chip(law === l.id)}
                onClick={() => {
                  setLaw(l.id);
                  if (searched) run(searched, l.id);
                }}
              >
                {t(l.shortName, l.urduName)}
              </button>
            ))}
          </div>
        </div>

        {!result && !isLoading && (
          <div className="animate-hero-enter mt-8 space-y-8" style={{ animationDelay: "90ms" }}>
            <div>
              <p
                className={`text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3 ${ur ? "urdu normal-case" : ""}`}
              >
                {t("Try", "آزمائیں")}
              </p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => {
                  const q = t(ex.en, ex.ur);
                  return (
                    <button
                      key={ex.en}
                      type="button"
                      onClick={() => {
                        setQuery(q);
                        run(q, law);
                      }}
                      className={`rounded-full border border-border/80 glass-surface px-4 py-2 text-sm hover:border-primary/50 hover:bg-primary/5 hover:-translate-y-0.5 active:scale-95 transition-all ${ur}`}
                    >
                      {q}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {LAWS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLaw(l.id === law ? undefined : l.id)}
                  className={`card-interactive text-start rounded-2xl border p-5 transition-all ${
                    law === l.id
                      ? "border-primary bg-primary/10 shadow-[var(--shadow-glow)]"
                      : "border-border/80 glass-surface hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
                      <Scale className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground truncate">
                        {t(l.name, l.urduName)}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground mt-0.5">
                        {t(`${l.unit}s · Pakistan Code`, `${l.urduUnit} · پاکستان کوڈ`)}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {isLoading && (
          <div className="mt-6 space-y-3" aria-busy="true">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-border/70 glass-surface p-5 animate-pulse space-y-2.5"
              >
                <div className="flex justify-between">
                  <div className="h-4 w-48 rounded bg-muted" />
                  <div className="h-4 w-20 rounded bg-muted" />
                </div>
                <div className="h-4 w-3/4 rounded bg-muted" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && result && (
          <div className="mt-6 animate-slide-down">
            {result.status === "unavailable" && (
              <p
                className={`rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300 ${ur}`}
              >
                {t(
                  "The legal knowledge base could not be searched right now. Please try again.",
                  "قانونی ذخیرہ اس وقت تلاش نہیں ہو سکا۔ دوبارہ کوشش کریں۔",
                )}
              </p>
            )}
            {result.status === "no_match" && (
              <p
                className={`rounded-2xl border border-border/80 glass-surface p-5 text-sm text-muted-foreground ${ur}`}
              >
                {t(
                  "No provision in the knowledge base matches this closely enough. It may be covered by a law that is not loaded yet.",
                  "ذخیرے میں کوئی شق اس سے کافی حد تک نہیں ملتی۔ ممکن ہے یہ کسی ایسے قانون میں ہو جو ابھی شامل نہیں۔",
                )}
              </p>
            )}
            {result.sources.length > 0 && (
              <>
                <p className={`text-sm text-muted-foreground mb-3.5 ${ur}`}>
                  {t(
                    `${result.sources.length} provisions for "${searched}"`,
                    `"${searched}" کے لیے ${result.sources.length} دفعات`,
                  )}
                </p>
                <ol className="space-y-3.5">
                  {result.sources.map((s, idx) => (
                    <LawResultCard key={s.id} source={s} index={idx} />
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </div>
    </PageShell>
  );
}

function LawResultCard({ source: s, index }: { source: LegalSource; index: number }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const pct = Math.round((s.score ?? 0) * 100);

  const handleCopySection = async () => {
    const ok = await copyText(
      `${s.unit} ${s.displayNumber}, ${s.lawName}\n${s.title}\n\n${s.text}`,
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <li
      style={{ animationDelay: `${index * 45}ms` }}
      className="animate-slide-down card-interactive rounded-2xl border border-border/80 glass-surface p-4 sm:p-5"
      dir="ltr"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-sm sm:text-base">
          <span className="inline-flex items-center rounded-lg bg-primary/15 px-2.5 py-0.5 font-mono text-xs sm:text-sm text-primary me-2">
            {s.unit} {s.displayNumber}
          </span>
          <span className="text-muted-foreground font-normal">{s.lawName}</span>
        </p>

        {s.matchedBy === "reference" ? (
          <span className="inline-flex items-center rounded-full bg-accent/20 px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
            {t("exact match", "عین مطابق")}
          </span>
        ) : (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-mono tabular-nums">
              {t(`relevance ${pct}%`, `مطابقت ${pct}%`)}
            </span>
            <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-[image:var(--gradient-primary)]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <p className="mt-2 font-medium text-foreground">
        {s.title}
        {s.parts > 1 && (
          <span className="text-muted-foreground font-normal">
            {" "}
            (part {s.part} of {s.parts})
          </span>
        )}
      </p>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <span>{t("Read the official text", "سرکاری متن پڑھیں")}</span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </button>

        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
            open ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="rounded-xl border border-border/70 bg-background/70 p-4 space-y-3">
              <p className="whitespace-pre-line text-sm text-muted-foreground leading-relaxed">
                {s.text}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/60">
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary underline"
                >
                  {t("Source: Pakistan Code", "ماخذ: پاکستان کوڈ")}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={handleCopySection}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium hover:border-primary/40 transition-colors"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  {copied ? t("Copied!", "کاپی ہو گیا!") : t("Copy text", "متن کاپی کریں")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
