import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  MessageSquareText,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  ListChecks,
  Scale,
  CheckCircle2,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { HeroSimulator } from "@/components/HeroSimulator";
import { AnimatedNumber, Reveal, SpotlightCard } from "@/components/Motion";
import { useLang } from "@/lib/i18n";
import { LAWS } from "@/lib/rag/laws";
import stats from "@/lib/rag/stats.json";

export const Route = createFileRoute("/")({ component: Index });

// Real numbers from the knowledge base (written by scripts/rag/build-knowledge.mjs).
const PROVISION_COUNT = stats.provisions;

function Index() {
  const { t, lang } = useLang();
  const [activeStep, setActiveStep] = useState(0);
  const ur = lang === "ur" ? "urdu" : "";

  const steps = [
    {
      icon: Mic,
      en: "Describe",
      ur: "بتائیں",
      descEn:
        "Speak or type in Urdu or English (speech is transcribed with Whisper), or upload a document.",
      descUr: "اردو یا انگریزی میں لکھیں یا بولیں، یا دستاویز اپ لوڈ کریں۔",
      detailEn:
        "Voice recordings in Urdu or English are transcribed with Groq Whisper with explicit script detection, and displayed so you can verify names, dates, and amounts before analysis.",
      detailUr:
        "اردو یا انگریزی آواز کو Whisper کے ذریعے تحریر میں بدلا جاتا ہے تاکہ آپ تجزیے سے پہلے نام، تاریخیں اور رقم چیک کر سکیں۔",
      badge: "Whisper v3 + PDF / Vision",
    },
    {
      icon: ListChecks,
      en: "Understand",
      ur: "سمجھنا",
      descEn:
        "The AI turns it into structured facts (events, people, losses, evidence, what is missing) that you review and correct.",
      descUr: "اے آئی اسے منظم حقائق میں بدلتا ہے: واقعات، افراد، نقصانات، ثبوت، اور کیا باقی ہے۔",
      detailEn:
        "Structured JSON extraction identifies timeline events, witnesses, losses, urgent alerts, and missing questions a lawyer will ask — and lets you edit every fact before drafts are built.",
      detailUr:
        "منظم حقائق میں واقعات کی ترتیب، گواہ، نقصانات اور باقی سوالات شامل ہوتے ہیں جنہیں آپ خود درست کر سکتے ہیں۔",
      badge: "Schema Extraction + Review",
    },
    {
      icon: Search,
      en: "Find the law",
      ur: "قانون تلاش",
      descEn: `The relevant provisions are retrieved from ${PROVISION_COUNT.toLocaleString()} Articles and Sections of official Pakistani law.`,
      descUr: `پاکستانی قانون کی ${PROVISION_COUNT.toLocaleString()} سرکاری دفعات میں سے متعلقہ دفعات تلاش کی جاتی ہیں۔`,
      detailEn:
        "Named references (like Section 489-F PPC) are looked up directly while each legal issue is searched semantically via bge-m3 embeddings in Vectorize.",
      detailUr:
        "مذکور دفعات کو براہِ راست اور ہر قانونی نکتے کو معنی کے لحاظ سے سرکاری ذخیرے میں تلاش کیا جاتا ہے۔",
      badge: `${PROVISION_COUNT.toLocaleString()} Official Provisions`,
    },
    {
      icon: BookOpenCheck,
      en: "Explain with sources",
      ur: "حوالوں کے ساتھ وضاحت",
      descEn: "A plain answer that cites the law it used, with any unverified citation flagged.",
      descUr:
        "سادہ جواب جو استعمال شدہ قانون کا حوالہ دیتا ہے، اور غیر تصدیق شدہ حوالے کی نشاندہی کرتا ہے۔",
      detailEn:
        "Every Section or Article cited in the explanation is cross-checked against retrieved sources. Draft FIR complaints and lawyer briefs are assembled by deterministic code from your reviewed facts.",
      detailUr:
        "ہر حوالے کی تصدیق کی جاتی ہے اور درخواست و وکیل کا خلاصہ صرف آپ کے تصدیق شدہ حقائق سے تیار ہوتا ہے۔",
      badge: "Citation Check + Drafts",
    },
  ];

  const currentStep = steps[activeStep];

  return (
    <PageShell>
      {/* HERO: Asymmetric Command Layout + Live Interactive AI Console */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-22 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div
              className="animate-hero-enter inline-flex items-center gap-2.5 rounded-full border border-primary/30 glass-surface px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs"
              style={{ animationDelay: "0ms" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className={ur}>
                {t(
                  "Free • Urdu + English • Grounded in official Pakistani law",
                  "مفت • اردو اور انگریزی • سرکاری پاکستانی قانون پر مبنی",
                )}
              </span>
            </div>

            <h1
              className={`animate-hero-enter mt-6 font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.05] tracking-tight ${ur}`}
              style={{ animationDelay: "80ms" }}
            >
              {lang === "ur" ? (
                <>
                  وکیل کے پاس جانے سے پہلے{" "}
                  <span className="animate-gradient-text bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
                    اپنی قانونی صورتحال سمجھیں۔
                  </span>
                </>
              ) : (
                <>
                  Understand your legal situation{" "}
                  <span className="animate-gradient-text bg-gradient-to-r from-primary via-primary-glow to-accent bg-clip-text text-transparent">
                    before you see a lawyer.
                  </span>
                </>
              )}
            </h1>

            <p
              className={`animate-hero-enter mt-5 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed ${ur}`}
              style={{ animationDelay: "160ms" }}
            >
              {t(
                "Tell PakLegal AI what happened, or show it a document you received. It explains the law that applies in plain language, and shows you exactly where each answer comes from.",
                "پاک لیگل اے آئی کو بتائیں کیا ہوا، یا ملنے والی دستاویز دکھائیں۔ یہ متعلقہ قانون سادہ زبان میں سمجھاتا ہے اور بتاتا ہے کہ ہر جواب کس قانون سے لیا گیا ہے۔",
              )}
            </p>

            <div
              className="animate-hero-enter mt-7 flex flex-wrap gap-3"
              style={{ animationDelay: "240ms" }}
            >
              <Link
                to="/incident"
                className="btn-shimmer group inline-flex items-center gap-2.5 rounded-full bg-[image:var(--gradient-primary)] px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200"
              >
                {t("Describe your incident", "اپنا واقعہ بیان کریں")}
                <ArrowRight className="h-4 w-4 rtl:rotate-180 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
              <Link
                to="/translator"
                className="inline-flex items-center gap-2 rounded-full border border-border/80 glass-surface px-6 py-3.5 text-sm font-semibold hover:border-primary/45 hover:bg-card hover:-translate-y-0.5 active:scale-95 transition-all duration-200 shadow-xs"
              >
                <FileText className="h-4 w-4 text-primary" />
                {t("Explain a document", "دستاویز سمجھیں")}
              </Link>
            </div>

            {/* Quick telemetry strip */}
            <div
              className="animate-hero-enter mt-9 grid grid-cols-3 gap-3 max-w-lg border-t border-border/60 pt-6"
              style={{ animationDelay: "320ms" }}
            >
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-foreground">
                  <AnimatedNumber value={stats.laws} duration={650} />
                </p>
                <p className={`text-xs text-muted-foreground mt-0.5 ${ur}`}>
                  {t("Official Codes", "سرکاری قوانین")}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-primary">
                  <AnimatedNumber value={PROVISION_COUNT} duration={1050} />
                </p>
                <p className={`text-xs text-muted-foreground mt-0.5 ${ur}`}>
                  {t("Law Provisions", "قانونی دفعات")}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-accent">
                  <AnimatedNumber value={stats.chunks} duration={1100} />
                </p>
                <p className={`text-xs text-muted-foreground mt-0.5 ${ur}`}>
                  {t("Indexed Chunks", "انڈیکس شدہ حصے")}
                </p>
              </div>
            </div>
          </div>

          <div className="animate-hero-enter lg:col-span-6" style={{ animationDelay: "180ms" }}>
            <HeroSimulator />
          </div>
        </div>
      </section>

      {/* BENTO CAPABILITY GRID */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {t("Two everyday problems", "دو روزمرہ مسائل")}
              </p>
              <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold ${ur}`}>
                {t("What it solves", "یہ کیا حل کرتا ہے")}
              </h2>
            </div>
            <Link
              to="/law"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {t("Browse all statutory codes", "تمام قوانین دیکھیں")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid lg:grid-cols-12 gap-5">
          {/* Bento Tile 1: Incident Triage (Large 7 cols) */}
          <Reveal className="lg:col-span-7" delay={40}>
            <SpotlightCard className="card-interactive h-full rounded-3xl border border-border/80 glass-surface">
              <Link
                to="/incident"
                className="group flex flex-col justify-between h-full p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/12 px-3 py-1 text-xs font-semibold text-accent">
                      {t("Problem 01", "مسئلہ 01")}
                    </span>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm group-hover:scale-105 transition-transform">
                      <MessageSquareText className="h-5 w-5" />
                    </span>
                  </div>

                  <p className={`mt-4 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(
                      "When you report an incident at a police station or to a lawyer, you explain it out loud while someone writes it down. Under stress, details get missed and you don't know which laws or rights apply.",
                      "تھانے یا وکیل کے پاس آپ واقعہ زبانی بتاتے ہیں اور کوئی اور لکھتا ہے۔ پریشانی میں تفصیلات رہ جاتی ہیں اور آپ کو معلوم نہیں ہوتا کہ کون سے قوانین اور حقوق لاگو ہوتے ہیں۔",
                    )}
                  </p>

                  <div className="my-5 h-px bg-gradient-to-r from-primary/35 via-border to-transparent" />

                  <h3
                    className={`font-display text-2xl font-bold text-foreground flex items-center gap-2 ${ur}`}
                  >
                    {t("Describe Your Incident", "اپنا واقعہ بیان کریں")}
                    <ArrowRight className="h-5 w-5 text-primary opacity-75 group-hover:opacity-100 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-all" />
                  </h3>
                  <p className={`mt-2.5 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(
                      "Speak or type what happened, in Urdu or English, before you go. PakLegal AI structures it into clear facts for you to check, explains the provisions that may apply, and helps you prepare a written complaint and a summary for your lawyer.",
                      "جانے سے پہلے جو ہوا اردو یا انگریزی میں بولیں یا لکھیں۔ پاک لیگل اے آئی اسے واضح حقائق میں ترتیب دیتا ہے جنہیں آپ چیک کر سکیں، متعلقہ دفعات سمجھاتا ہے، اور تحریری درخواست اور وکیل کے لیے خلاصہ تیار کرنے میں مدد کرتا ہے۔",
                    )}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    t("Voice + Text", "آواز + تحریر"),
                    t("Human Fact Review", "حقائق کی جانچ"),
                    t("Draft Complaint", "درخواست کا مسودہ"),
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/70 bg-background/65 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            </SpotlightCard>
          </Reveal>

          {/* Bento Tile 2: Document Explainer (5 cols) */}
          <Reveal className="lg:col-span-5" delay={110}>
            <SpotlightCard className="card-interactive h-full rounded-3xl border border-border/80 glass-surface">
              <Link
                to="/translator"
                className="group flex flex-col justify-between h-full p-6 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/12 px-3 py-1 text-xs font-semibold text-accent">
                      {t("Problem 02", "مسئلہ 02")}
                    </span>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25 group-hover:bg-[image:var(--gradient-primary)] group-hover:text-primary-foreground transition-all">
                      <FileText className="h-5 w-5" />
                    </span>
                  </div>

                  <p className={`mt-4 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(
                      "You pay a lawyer just to find out what a legal notice, summons or court order actually says.",
                      "صرف یہ جاننے کے لیے کہ قانونی نوٹس، سمن یا عدالتی حکم میں کیا لکھا ہے، آپ کو وکیل کو فیس دینی پڑتی ہے۔",
                    )}
                  </p>

                  <div className="my-5 h-px bg-gradient-to-r from-primary/35 via-border to-transparent" />

                  <h3
                    className={`font-display text-2xl font-bold text-foreground flex items-center gap-2 ${ur}`}
                  >
                    {t("Document Explainer", "دستاویز کی وضاحت")}
                    <ArrowRight className="h-5 w-5 text-primary opacity-75 group-hover:opacity-100 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-all" />
                  </h3>
                  <p className={`mt-2.5 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(
                      "Upload a PDF or a photo. Get a plain Urdu or English summary, the deadlines, what you must do, and the laws the document mentions explained from their official text.",
                      "پی ڈی ایف یا تصویر اپ لوڈ کریں۔ سادہ اردو یا انگریزی خلاصہ، مہلتیں، آپ کی ذمہ داریاں، اور دستاویز میں مذکور قوانین کی سرکاری متن سے وضاحت حاصل کریں۔",
                    )}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    t("PDF & Photos", "پی ڈی ایف و تصویر"),
                    t("Deadlines & Risks", "مہلتیں و خطرات"),
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-border/70 bg-background/65 px-3 py-1 text-xs font-medium text-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            </SpotlightCard>
          </Reveal>

          {/* Bento Tile 3: Search the Law (5 cols) */}
          <Reveal className="lg:col-span-5" delay={150}>
            <SpotlightCard className="card-interactive h-full rounded-3xl border border-border/80 glass-surface">
              <Link to="/law" className="group flex flex-col justify-between h-full p-6 sm:p-7">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                      {t("Semantic Lookup", "معنی کے لحاظ سے تلاش")}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary group-hover:bg-[image:var(--gradient-primary)] group-hover:text-primary-foreground transition-all">
                      <Search className="h-5 w-5" />
                    </span>
                  </div>
                  <h3
                    className={`mt-4 font-display text-xl font-bold flex items-center gap-2 ${ur}`}
                  >
                    {t("Search the Law", "قانون تلاش کریں")}
                    <ArrowRight className="h-4 w-4 text-primary group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                  </h3>
                  <p className={`mt-2 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(
                      "Look up what the Constitution, PPC, CrPC or PECA actually says, by meaning, in Urdu or English — with no AI writing.",
                      "آئین، تعزیرات، ضابطہ فوجداری یا پیکا میں اصل میں کیا لکھا ہے، اردو یا انگریزی میں تلاش کریں — بغیر اے آئی کی تبدیلی کے۔",
                    )}
                  </p>
                </div>
                <div className="mt-5 rounded-xl border border-border/70 bg-background/65 px-3.5 py-2.5 font-mono text-xs text-muted-foreground flex items-center justify-between">
                  <span>"Section 489-F PPC"</span>
                  <span className="text-primary font-semibold">bge-m3 →</span>
                </div>
              </Link>
            </SpotlightCard>
          </Reveal>

          {/* Bento Tile 4: Covered Laws & Scope Transparency (7 cols) */}
          <Reveal className="lg:col-span-7" delay={200}>
            <div className="h-full rounded-3xl border border-border/80 glass-surface p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  {t("Knowledge Scope", "شامل قوانین کا دائرہ")}
                </p>
                <div className="mt-4 grid sm:grid-cols-2 gap-2.5">
                  {LAWS.map((l) => (
                    <Link
                      key={l.id}
                      to="/law"
                      className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-background/60 px-3.5 py-2.5 hover:border-primary/45 transition-colors"
                    >
                      <Scale className="h-4 w-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {t(l.shortName, l.urduName)}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {t(l.name, l.urduUnit)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
              <p className={`mt-4 text-xs text-muted-foreground leading-relaxed ${ur}`}>
                {t(
                  "Currently covers the Constitution of Pakistan, the Pakistan Penal Code, the Code of Criminal Procedure and the Prevention of Electronic Crimes Act. Family, tenancy, labour and consumer law are not included yet; when a question falls outside these laws, PakLegal AI says so instead of guessing.",
                  "فی الحال آئینِ پاکستان، تعزیراتِ پاکستان، ضابطہ فوجداری اور پیکا ایکٹ شامل ہیں۔ خاندانی، کرایہ داری، مزدوری اور صارف کے قوانین ابھی شامل نہیں؛ جب سوال ان قوانین سے باہر ہو تو پاک لیگل اے آئی اندازہ لگانے کے بجائے یہ بتا دیتا ہے۔",
                )}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* INTERACTIVE 4-STEP PIPELINE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-14">
        <Reveal>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-primary font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {t("Interactive Architecture", "طریقہ کار")}
          </p>
          <h2 className={`mt-2 font-display text-3xl sm:text-4xl font-bold ${ur}`}>
            {t("How it works", "یہ کیسے کام کرتا ہے")}
          </h2>
        </Reveal>

        <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const active = activeStep === i;
            return (
              <li key={s.en}>
                <button
                  type="button"
                  onClick={() => setActiveStep(i)}
                  className={`w-full h-full text-start rounded-2xl border p-5 transition-all duration-300 ${
                    active
                      ? "border-primary bg-primary/10 shadow-[var(--shadow-glow)] -translate-y-1"
                      : "border-border/80 glass-surface hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl transition-colors ${
                        active
                          ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm"
                          : "bg-muted text-primary"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-sm font-bold text-primary/60 tabular-nums">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className={`mt-4 font-display text-lg font-bold ${ur}`}>{t(s.en, s.ur)}</h3>
                  <p className={`mt-1.5 text-sm text-muted-foreground leading-relaxed ${ur}`}>
                    {t(s.descEn, s.descUr)}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Interactive pipeline detail drawer */}
        <div
          key={activeStep}
          className="animate-scale-pop mt-5 rounded-2xl border border-primary/25 glass-surface p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-[var(--shadow-soft)]"
        >
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {currentStep.badge}
            </span>
            <p className={`mt-2 text-sm text-foreground leading-relaxed ${ur}`}>
              {t(currentStep.detailEn, currentStep.detailUr)}
            </p>
          </div>
          <Link
            to={activeStep === 2 ? "/law" : "/incident"}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-primary)] px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm"
          >
            {t("Try it now", "ابھی آزمائیں")}
            <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </div>
      </section>

      {/* KNOWLEDGE BASE TRUST BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 pb-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-[image:var(--gradient-primary)] text-primary-foreground p-8 sm:p-11 shadow-[var(--shadow-elevated)]">
            <div
              className="pointer-events-none absolute -top-24 -end-20 h-64 w-64 rounded-full bg-accent/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative grid sm:grid-cols-3 gap-8 items-start">
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold">
                  <AnimatedNumber value={stats.laws} duration={700} />
                </p>
                <p className={`mt-2 text-sm opacity-90 leading-relaxed ${ur}`}>
                  {t(
                    "Official Pakistani laws, from Pakistan Code",
                    "پاکستان کوڈ سے سرکاری پاکستانی قوانین",
                  )}
                </p>
              </div>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold">
                  <AnimatedNumber value={PROVISION_COUNT} duration={1100} />
                </p>
                <p className={`mt-2 text-sm opacity-90 leading-relaxed ${ur}`}>
                  {t("Articles and Sections searchable", "قابلِ تلاش دفعات")}
                </p>
              </div>
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <p className={`mt-2.5 text-sm opacity-90 leading-relaxed ${ur}`}>
                  {t(
                    "Every answer shows its sources; citations not found in them are flagged",
                    "ہر جواب اپنے حوالے دکھاتا ہے، اور غیر مصدقہ حوالوں کی نشاندہی ہوتی ہے",
                  )}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
