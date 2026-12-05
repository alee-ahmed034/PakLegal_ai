import { useEffect, useState } from "react";
import { Check, Copy, Printer, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { copyText, printDocument } from "@/lib/document-actions";

type Props = {
  generated: string;
  // Keeps the person's edits (e.g. in localStorage) so they survive a reload.
  value: string | null;
  onChange: (text: string | null) => void;
  printTitle: string;
  note: string;
};

// A draft the person finishes themselves: edit freely, then copy or print.
export function EditableDraft({ generated, value, onChange, printTitle, note }: Props) {
  const { t, lang } = useLang();
  const [copied, setCopied] = useState(false);
  const text = value ?? generated;

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const print = () => {
    const el = document.createElement("div");
    const body = document.createElement("div");
    body.style.whiteSpace = "pre-wrap";
    body.setAttribute("dir", "auto");
    body.textContent = text;
    el.appendChild(body);
    if (!printDocument(`${printTitle} | PakLegal AI`, el)) {
      toast.error(
        t(
          "Please allow pop-ups for this site to print.",
          "پرنٹ کرنے کے لیے اس سائٹ کو پاپ اپ کی اجازت دیں۔",
        ),
      );
    }
  };

  const button =
    "inline-flex items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 py-2 text-sm font-medium hover:border-primary/40 hover:bg-muted/70 active:scale-95 transition-all";

  return (
    <div className="animate-slide-down">
      <div className="flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          className={`${button} ${copied ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : ""}`}
          onClick={async () =>
            (await copyText(text))
              ? setCopied(true)
              : toast.error(
                  t(
                    "Could not copy. Select the text and copy it manually.",
                    "کاپی نہیں ہو سکا۔ متن منتخب کر کے خود کاپی کریں۔",
                  ),
                )
          }
        >
          {copied ? <Check className="h-4 w-4 animate-scale-pop" /> : <Copy className="h-4 w-4" />}
          {copied ? t("Copied!", "کاپی ہو گیا!") : t("Copy", "کاپی کریں")}
        </button>
        <button type="button" className={button} onClick={print}>
          <Printer className="h-4 w-4" />
          {t("Print", "پرنٹ")}
        </button>
        {value !== null && (
          <button type="button" className={button} onClick={() => onChange(null)}>
            <RotateCcw className="h-4 w-4" />
            {t("Reset to generated", "اصل مسودہ بحال کریں")}
          </button>
        )}
      </div>
      <div className="rounded-xl border border-input bg-background/90 overflow-hidden shadow-inner focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
        <div className="h-1 bg-gradient-to-r from-primary/60 via-primary-glow/60 to-accent/60" />
        <textarea
          dir="auto"
          rows={20}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          aria-label={printTitle}
          className="w-full bg-transparent p-4 sm:p-5 text-sm leading-relaxed focus:outline-none resize-y"
        />
      </div>
      <p className={`mt-2.5 text-xs text-muted-foreground ${lang === "ur" ? "urdu" : ""}`}>
        ⚠️ {note}
      </p>
    </div>
  );
}
