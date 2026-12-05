import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  MessageSquareText,
  Mic,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { TiltFrame, VoiceWaveform } from "@/components/Motion";

type Mode = "incident" | "document" | "statutes";

/**
 * Interactive animated Legal AI console preview displayed in the hero section.
 * Cycles automatically between Incident Triage, Document Scanner, and Statute Lookup,
 * and lets users click tabs to inspect each capability live.
 */
export function HeroSimulator() {
  const { t, lang } = useLang();
  const [mode, setMode] = useState<Mode>("incident");
  const [paused, setPaused] = useState(false);
  const ur = lang === "ur" ? "urdu" : "";

  useEffect(() => {
    if (paused) return;
    const order: Mode[] = ["incident", "document", "statutes"];
    const id = window.setInterval(() => {
      setMode((curr) => order[(order.indexOf(curr) + 1) % order.length]);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused]);

  const tabs: { id: Mode; en: string; ur: string; icon: typeof Mic }[] = [
    { id: "incident", en: "Incident Triage", ur: "واقعہ تجزیہ", icon: MessageSquareText },
    { id: "document", en: "Document Scan", ur: "دستاویز اسکین", icon: FileSearch },
    { id: "statutes", en: "Statute Search", ur: "قانون تلاش", icon: Search },
  ];

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="pointer-events-none absolute -inset-8 rounded-[2.5rem] opacity-75"
        style={{
          background:
            "radial-gradient(ellipse at 35% 30%, color-mix(in oklch, var(--primary) 22%, transparent), transparent 60%), radial-gradient(ellipse at 75% 75%, color-mix(in oklch, var(--accent) 18%, transparent), transparent 60%)",
        }}
        aria-hidden="true"
      />

      <TiltFrame>
        <div className="relative rounded-3xl border border-border/80 glass-surface shadow-[var(--shadow-elevated)] overflow-hidden">
          {/* Top console chrome */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/50 px-4 py-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              {t("Live RAG Pipeline", "لائیو قانونی نظام")}
            </div>
          </div>

          {/* Interactive mode switcher */}
          <div className="px-4 pt-4">
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-border/70 bg-background/60 p-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setPaused(true);
                    }}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-all duration-200 ${
                      active
                        ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className={`truncate ${ur}`}>{t(tab.en, tab.ur)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic animated preview body */}
          <div className="p-4 sm:p-5 min-h-[340px] flex flex-col justify-between">
            {mode === "incident" && (
              <div key="incident" className="animate-scale-pop space-y-3.5">
                <div className="rounded-2xl border border-border/70 bg-background/70 p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                      <Mic className="h-3.5 w-3.5" />
                      {t("Whisper Urdu + English Voice", "اردو / انگریزی آواز")}
                    </span>
                    <VoiceWaveform active={false} />
                  </div>
                  <p className={`text-xs sm:text-sm text-foreground leading-relaxed ${ur}`}>
                    {t(
                      '"Two armed men snatched my phone and Rs. 35,000 in Saddar, and the station refused my FIR..."',
                      '"صدر میں دو مسلح افراد نے میرا فون اور 35,000 روپے چھین لیے اور تھانے نے ایف آئی آر درج نہیں کی..."',
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
                    <p className="font-mono text-[10px] uppercase text-muted-foreground">
                      {t("Extracted Facts", "اخذ شدہ حقائق")}
                    </p>
                    <p className={`mt-1 text-xs font-semibold text-foreground ${ur}`}>
                      {t("Robbery · Witness · Refusal", "ڈکیتی · گواہ · انکار")}
                    </p>
                  </div>
                  <div className="rounded-xl border border-primary/25 bg-primary/10 p-3">
                    <p className="font-mono text-[10px] uppercase text-primary">
                      {t("Output Ready", "تیار دستاویز")}
                    </p>
                    <p className={`mt-1 text-xs font-semibold text-foreground ${ur}`}>
                      {t("FIR Complaint + Brief", "درخواست + خلاصہ")}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    { code: "PPC § 392", title: "Punishment for robbery", pct: 94 },
                    { code: "CrPC § 154", title: "Information in cognizable cases (FIR)", pct: 91 },
                  ].map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/80 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-semibold text-primary shrink-0">
                          {item.code}
                        </span>
                        <span className="text-muted-foreground truncate">{item.title}</span>
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-primary shrink-0">
                        {item.pct}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mode === "document" && (
              <div key="document" className="animate-scale-pop space-y-3.5">
                <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-background/75 p-4">
                  {/* Animated laser scanner beam */}
                  <div
                    className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-primary/25 to-transparent border-t-2 border-primary/70"
                    aria-hidden="true"
                  />
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] font-semibold text-primary">
                      LEGAL_NOTICE_SUMMONS.PDF
                    </span>
                    <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-semibold text-accent">
                      {t("Scanning clauses", "شقوں کا تجزیہ")}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="h-2.5 w-11/12 rounded bg-muted" />
                    <div className="h-2.5 w-4/5 rounded bg-muted" />
                    <div className="h-2.5 w-3/5 rounded bg-muted" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                    <p className="font-mono text-[10px] uppercase text-amber-500">
                      {t("Risk Flag", "خطرہ")}
                    </p>
                    <p className={`mt-1 text-xs font-semibold text-foreground ${ur}`}>
                      {t("14-Day Reply Deadline", "14 دن کی مہلت")}
                    </p>
                  </div>
                  <div className="rounded-xl border border-primary/30 bg-primary/10 p-3">
                    <p className="font-mono text-[10px] uppercase text-primary">
                      {t("Cited Law", "مذکور قانون")}
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-foreground">
                      PPC § 489-F
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-card/80 p-3 flex items-center gap-2.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span className={ur}>
                    {t(
                      "Plain English, Urdu, or dual side-by-side explanation",
                      "انگریزی، اردو یا دونوں زبانوں میں سادہ وضاحت",
                    )}
                  </span>
                </div>
              </div>
            )}

            {mode === "statutes" && (
              <div key="statutes" className="animate-scale-pop space-y-3">
                <div className="flex items-center gap-2 rounded-xl border border-primary/35 bg-background/80 px-3.5 py-2.5 text-xs">
                  <Search className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-foreground font-medium truncate">
                    {t("arrest without a warrant", "بغیر وارنٹ گرفتاری")}
                  </span>
                  <span className="ms-auto font-mono text-[10px] rounded bg-primary/15 px-1.5 py-0.5 text-primary">
                    bge-m3
                  </span>
                </div>

                {[
                  {
                    unit: "Section 54",
                    law: "Code of Criminal Procedure, 1898",
                    title: "When police may arrest without warrant",
                    score: "96%",
                  },
                  {
                    unit: "Article 10",
                    law: "Constitution of Pakistan, 1973",
                    title: "Safeguards as to arrest and detention",
                    score: "93%",
                  },
                ].map((s) => (
                  <div
                    key={s.unit}
                    className="rounded-xl border border-border/75 bg-card/85 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
                        <Scale className="h-3.5 w-3.5" />
                        {s.unit}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-accent">
                        {s.score} {t("match", "مطابقت")}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-foreground">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground">{s.law}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span className={ur}>{t("Every citation verified", "ہر حوالہ تصدیق شدہ")}</span>
              </span>
              <Link
                to={
                  mode === "incident" ? "/incident" : mode === "document" ? "/translator" : "/law"
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <span>{t("Open tool", "کھولیں")}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </TiltFrame>
    </div>
  );
}
