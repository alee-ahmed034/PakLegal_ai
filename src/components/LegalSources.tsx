import { useState } from "react";
import { AlertTriangle, BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import { useLang } from "@/lib/i18n";
import type { GroundedAnswer } from "@/lib/ai-functions";
import { isSourceCited as isCited } from "@/lib/rag/context";
import type { LegalSource } from "@/lib/rag/retrieve";

function SourceItem({ source, index }: { source: LegalSource; index: number }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <li className="rounded-xl border border-border/70 bg-muted/40 overflow-hidden transition-colors hover:border-primary/35">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        dir="ltr"
        className="w-full flex items-start justify-between gap-2 px-3 py-2 text-start text-foreground transition-colors hover:bg-muted/60"
      >
        <span className="leading-snug">
          <span className="inline-flex items-center justify-center rounded bg-primary/12 px-1.5 py-0.5 font-semibold text-primary me-1.5">
            [{index + 1}]
          </span>
          <span className="font-semibold">
            {source.unit} {source.displayNumber}, {source.lawName}
          </span>
          <span className="text-muted-foreground">: {source.title}</span>
          {source.parts > 1 && (
            <span className="text-muted-foreground">
              {" "}
              (part {source.part} of {source.parts})
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted-foreground mt-0.5 transition-transform duration-300 ${open ? "rotate-180 text-primary" : ""}`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border/60 bg-background/60 px-3 py-2.5 space-y-2">
            <p
              className="whitespace-pre-line text-muted-foreground leading-relaxed text-xs"
              dir="ltr"
            >
              {source.text}
            </p>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              {t("Official text on Pakistan Code", "پاکستان کوڈ پر سرکاری متن")}
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

// Shows which legal provisions an answer was based on. Numbers match the [n] citations in the
// answer; provisions that were retrieved but not used are listed separately.
export function LegalSources({ text, sources, retrieval, unsupportedCitations }: GroundedAnswer) {
  const { t, lang } = useLang();
  const [showUnused, setShowUnused] = useState(false);
  const urdu = lang === "ur" ? "urdu" : "";
  const indexed = sources.map((source, index) => ({ source, index }));
  const cited = indexed.filter(({ source, index }) => isCited(text, source, index));
  const unused = indexed.filter(({ source, index }) => !isCited(text, source, index));

  return (
    <div className="mt-4 border-t border-border/70 pt-3 text-xs space-y-2.5">
      {cited.length > 0 && (
        <div>
          <p className={`flex items-center gap-1.5 font-semibold text-foreground ${urdu}`}>
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            {t(
              `Legal sources cited (${cited.length})`,
              `حوالہ دیے گئے قانونی ماخذ (${cited.length})`,
            )}
          </p>
          <ol className="mt-2 space-y-1.5">
            {cited.map(({ source, index }) => (
              <SourceItem key={source.id} source={source} index={index} />
            ))}
          </ol>
        </div>
      )}

      {unused.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowUnused((v) => !v)}
            aria-expanded={showUnused}
            className={`inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors ${urdu}`}
          >
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${showUnused ? "rotate-180" : ""}`}
            />
            {t(
              `Also retrieved, not used in this answer (${unused.length})`,
              `مزید حاصل شدہ، اس جواب میں استعمال نہیں ہوئے (${unused.length})`,
            )}
          </button>
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
              showUnused ? "grid-rows-[1fr] opacity-100 mt-2" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <ol className="overflow-hidden space-y-1.5">
              {unused.map(({ source, index }) => (
                <SourceItem key={source.id} source={source} index={index} />
              ))}
            </ol>
          </div>
        </div>
      )}

      {retrieval === "no_match" && (
        <p
          className={`flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-muted-foreground ${urdu}`}
        >
          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          {t(
            "No matching provision was found in the legal knowledge base. This answer is general guidance, not based on a specific law.",
            "قانونی ذخیرے میں کوئی متعلقہ شق نہیں ملی۔ یہ جواب عمومی رہنمائی ہے، کسی مخصوص قانون پر مبنی نہیں۔",
          )}
        </p>
      )}

      {retrieval === "unavailable" && (
        <p
          className={`flex items-start gap-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5 text-muted-foreground ${urdu}`}
        >
          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          {t(
            "Legal sources could not be searched right now, so this answer is not based on retrieved law.",
            "قانونی ذرائع اس وقت تلاش نہیں ہو سکے، اس لیے یہ جواب حاصل کردہ قانون پر مبنی نہیں۔",
          )}
        </p>
      )}

      {unsupportedCitations.length > 0 && (
        <p
          className={`flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-800 dark:text-amber-300 ${urdu}`}
        >
          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>
            {t(
              "Also mentioned, but not in the retrieved sources (please verify): ",
              "یہ بھی مذکور ہے مگر حاصل کردہ ذرائع میں شامل نہیں (براہ کرم تصدیق کریں): ",
            )}
            <span dir="ltr" className="font-medium">
              {unsupportedCitations.join(", ")}
            </span>
          </span>
        </p>
      )}
    </div>
  );
}
