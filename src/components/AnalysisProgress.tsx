import { useEffect, useState } from "react";
import { Check, FileSearch, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";

type Stage = {
  icon: typeof Sparkles;
  en: string;
  ur: string;
  subEn: string;
  subUr: string;
};

const STAGES: Record<"incident" | "document", Stage[]> = {
  incident: [
    {
      icon: Sparkles,
      en: "Structuring timeline & facts",
      ur: "واقعات اور حقائق ترتیب دیے جا رہے ہیں",
      subEn: "Identifying dates, people, losses & legal issues",
      subUr: "تاریخیں، افراد، نقصانات اور قانونی نکات کی نشاندہی",
    },
    {
      icon: FileSearch,
      en: "Searching official Pakistani law",
      ur: "سرکاری پاکستانی قانون میں تلاش جاری ہے",
      subEn: "Matching Constitution, PPC, CrPC & PECA provisions",
      subUr: "آئین، تعزیرات، ضابطہ فوجداری اور پیکا سے مطابقت",
    },
    {
      icon: ShieldCheck,
      en: "Explaining & verifying citations",
      ur: "وضاحت اور حوالوں کی تصدیق ہو رہی ہے",
      subEn: "Grounding every answer in retrieved statutory text",
      subUr: "ہر جواب کو سرکاری متن سے منسلک کیا جا رہا ہے",
    },
  ],
  document: [
    {
      icon: FileSearch,
      en: "Reading document & extracting clauses",
      ur: "دستاویز پڑھی اور شقیں اخذ کی جا رہی ہیں",
      subEn: "Detecting cited Articles, Sections & key dates",
      subUr: "مذکور دفعات اور اہم تاریخوں کی نشاندہی",
    },
    {
      icon: Scale,
      en: "Retrieving official statutory text",
      ur: "قانونی دفعات کا سرکاری متن تلاش ہو رہا ہے",
      subEn: "Cross-referencing against Pakistan Code provisions",
      subUr: "پاکستان کوڈ کے سرکاری متن سے جانچ",
    },
    {
      icon: ShieldCheck,
      en: "Writing plain-language explanation",
      ur: "سادہ زبان میں وضاحت لکھی جا رہی ہے",
      subEn: "Summarizing obligations, deadlines, risks & sources",
      subUr: "ذمہ داریوں، مہلتوں، خطرات اور حوالوں کا خلاصہ",
    },
  ],
};

/**
 * Animated multi-stage pipeline indicator displayed while AI analysis runs.
 */
export function AnalysisProgress({ mode }: { mode: "incident" | "document" }) {
  const { t, lang } = useLang();
  const [activeStage, setActiveStage] = useState(0);
  const stages = STAGES[mode];
  const ur = lang === "ur" ? "urdu" : "";

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStage((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 2800);
    return () => window.clearInterval(id);
  }, [stages.length]);

  const progressPct = ((activeStage + 1) / stages.length) * 100;

  return (
    <div className="animate-scale-pop mt-5 rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className={`text-xs font-semibold uppercase tracking-wider text-primary ${ur}`}>
          {t("Legal AI Pipeline Running", "قانونی تجزیہ جاری ہے")}
        </span>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {activeStage + 1} / {stages.length}
        </span>
      </div>

      {/* Smooth progress bar with shimmer */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-primary/15 mb-4">
        <div
          className="h-full rounded-full bg-[image:var(--gradient-primary)] transition-all duration-700 ease-out relative overflow-hidden"
          style={{ width: `${progressPct}%` }}
        >
          <span
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
            style={{ animation: "shimmer-sweep 1.5s infinite" }}
          />
        </div>
      </div>

      <ol className="space-y-2.5">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const done = idx < activeStage;
          const active = idx === activeStage;
          return (
            <li
              key={stage.en}
              className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all duration-300 ${
                active
                  ? "bg-card border border-primary/30 shadow-[var(--shadow-soft)]"
                  : done
                    ? "opacity-85"
                    : "opacity-45"
              }`}
            >
              <span
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "bg-primary/15 text-primary animate-pulse"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-semibold text-foreground ${ur}`}>
                  {t(stage.en, stage.ur)}
                </p>
                <p className={`text-xs text-muted-foreground ${ur}`}>
                  {t(stage.subEn, stage.subUr)}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
