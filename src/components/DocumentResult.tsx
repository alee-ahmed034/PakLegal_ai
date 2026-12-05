import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Printer, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { copyText, printDocument } from "@/lib/document-actions";
import { MarkdownResult } from "@/components/MarkdownResult";

type Props = {
  text: string;
  heading: string;
  printTitle: string;
  resetLabel: string;
  onReset: () => void;
  disclaimer: string;
  // Shown under the document: the legal sources it was based on.
  footer?: ReactNode;
};

// Generated document with Copy / Print / Start-over actions.
export function DocumentResult({
  text,
  heading,
  printTitle,
  resetLabel,
  onReset,
  disclaimer,
  footer,
}: Props) {
  const { t, lang } = useLang();
  const [copied, setCopied] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    if (await copyText(text)) setCopied(true);
    else
      toast.error(
        t(
          "Could not copy. Please select the text and copy it manually.",
          "کاپی نہیں ہو سکا۔ متن منتخب کر کے خود کاپی کریں۔",
        ),
      );
  }, [text, t]);

  const handlePrint = useCallback(() => {
    if (!printDocument(`${printTitle} | PakLegal AI`, contentRef.current)) {
      toast.error(
        t(
          "Please allow pop-ups for this site to print.",
          "پرنٹ کرنے کے لیے اس سائٹ کو پاپ اپ کی اجازت دیں۔",
        ),
      );
    }
  }, [printTitle, t]);

  const buttonClass =
    "inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 px-3.5 py-2 text-sm font-medium hover:border-primary/40 hover:bg-muted/70 active:scale-95 transition-all";

  return (
    <div className="animate-hero-enter">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <h2
          className={`font-display text-xl sm:text-2xl font-semibold ${lang === "ur" ? "urdu" : ""}`}
        >
          {heading}
        </h2>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopy}
            className={`${buttonClass} ${copied ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : ""}`}
          >
            {copied ? (
              <Check className="h-4 w-4 animate-scale-pop" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? t("Copied!", "کاپی ہو گیا!") : t("Copy", "کاپی کریں")}
          </button>
          <button type="button" onClick={handlePrint} className={buttonClass}>
            <Printer className="h-4 w-4" />
            {t("Print", "پرنٹ")}
          </button>
          <button type="button" onClick={onReset} className={buttonClass}>
            <RotateCcw className="h-4 w-4" />
            {resetLabel}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-border/80 glass-surface shadow-[var(--shadow-soft)] overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-primary via-primary-glow to-accent" />
        <div ref={contentRef} className="p-5 sm:p-7">
          <MarkdownResult text={text} />
        </div>
      </div>

      {footer}

      <p className={`mt-4 text-xs text-muted-foreground ${lang === "ur" ? "urdu" : ""}`}>
        ⚠️ {disclaimer}
      </p>
    </div>
  );
}
