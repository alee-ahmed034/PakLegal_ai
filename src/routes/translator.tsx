import { createFileRoute } from "@tanstack/react-router";
import {
  Upload,
  FileText,
  Loader2,
  ChevronRight,
  ChevronLeft,
  Check,
  Sparkles,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { PageHeader } from "@/components/PageHeader";
import { AnalysisProgress } from "@/components/AnalysisProgress";
import { useLang } from "@/lib/i18n";
import { useState, useCallback, useEffect, useRef } from "react";
import { translateDocument, type GroundedAnswer } from "@/lib/ai-functions";
import { DocumentResult } from "@/components/DocumentResult";
import { LegalSources } from "@/components/LegalSources";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { toast } from "sonner";

export const Route = createFileRoute("/translator")({
  component: Page,
  head: () => ({ meta: [{ title: "Document Explainer | PakLegal AI" }] }),
});

type Tab = "upload" | "paste";
type LangChoice = "en" | "ur" | "both";
type Step = "document" | "language";

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Phone photos are often several MB; the AI accepts images up to ~3 MB.
// Downscale to a size that keeps document text readable.
const MAX_IMAGE_SIDE = 2000;
async function prepareImage(file: File): Promise<{ base64: string; mediaType: string }> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
      bitmap.close();
      return { base64: await fileToBase64(file), mediaType: file.type };
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("Could not compress image");
    return { base64: await fileToBase64(blob), mediaType: "image/jpeg" };
  } catch {
    // Browser can't decode this format (e.g. HEIC outside Safari): send as-is.
    return { base64: await fileToBase64(file), mediaType: file.type };
  }
}

function isSupportedFile(f: File): boolean {
  return f.type === "application/pdf" || f.type.startsWith("image/") || /\.pdf$/i.test(f.name);
}

function Page() {
  const { t, lang } = useLang();
  const [step, setStep] = useState<Step>("document");
  const [tab, setTab] = useState<Tab>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLang, setSelectedLang] = useState<LangChoice | null>(null);
  const [result, setResult] = useLocalStorage<GroundedAnswer | null>(
    "document-explainer-result",
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const canProceed = tab === "upload" ? !!file : pasteText.trim().length > 10;

  const acceptFile = useCallback(
    (f: File) => {
      if (!isSupportedFile(f)) {
        toast.error(
          t(
            "Please upload a PDF or an image (JPG, PNG).",
            "براہ کرم پی ڈی ایف یا تصویر (JPG, PNG) اپ لوڈ کریں۔",
          ),
        );
        return;
      }
      if (f.size > 10 * 1024 * 1024) {
        toast.error(t("File must be under 10 MB.", "فائل 10 میگابائٹ سے کم ہونی چاہیے۔"));
        return;
      }
      setFile(f);
    },
    [t],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) acceptFile(f);
    },
    [acceptFile],
  );

  const handleAnalyze = useCallback(
    async (chosenLang: LangChoice) => {
      setIsLoading(true);
      setResult(null);
      try {
        let payload: {
          text?: string;
          fileBase64?: string;
          mediaType?: string;
          language: LangChoice;
        };
        if (tab === "upload" && file) {
          const { base64, mediaType } = file.type.startsWith("image/")
            ? await prepareImage(file)
            : { base64: await fileToBase64(file), mediaType: "application/pdf" };
          payload = { fileBase64: base64, mediaType, language: chosenLang };
        } else if (tab === "paste" && pasteText.trim().length > 10) {
          payload = { text: pasteText.trim(), language: chosenLang };
        } else {
          toast.error(
            t(
              "Please upload a file or paste document text.",
              "فائل اپ لوڈ کریں یا متن چسپاں کریں۔",
            ),
          );
          setIsLoading(false);
          return;
        }
        const res = await translateDocument({ data: payload });
        setResult(res);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : t("An error occurred. Please try again.", "ایک خرابی آئی۔ دوبارہ کوشش کریں۔");
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [tab, file, pasteText, t, setResult],
  );

  const handleReset = useCallback(() => {
    setFile(null);
    setPasteText("");
    setResult(null);
    setSelectedLang(null);
    setStep("document");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [setResult]);

  const header = (
    <PageHeader
      eyebrow={t("AI Document Scanner & Explainer", "دستاویز کا آسان ترجمہ و تجزیہ")}
      titleEn="Document Explainer"
      titleUr="دستاویز کی وضاحت"
      descEn="Upload a legal notice, summons, FIR or court order, as a PDF or a photo. Get a plain-language summary, deadlines, what you must do, and the laws it mentions explained from their official text."
      descUr="قانونی نوٹس، سمن، ایف آئی آر یا عدالتی حکم پی ڈی ایف یا تصویر کی صورت میں اپ لوڈ کریں۔ سادہ خلاصہ، مہلتیں، آپ کی ذمہ داریاں، اور اس میں مذکور قوانین کی سرکاری متن سے وضاحت حاصل کریں۔"
    />
  );

  if (result) {
    return (
      <PageShell>
        {header}
        <div className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
          <DocumentResult
            text={result.text}
            footer={<LegalSources {...result} />}
            heading={t("Document Analysis", "دستاویز کا تجزیہ")}
            printTitle="Document Analysis"
            resetLabel={t("New Analysis", "نیا تجزیہ")}
            onReset={handleReset}
            disclaimer={t(
              "This analysis is AI-generated for informational purposes only. Consult a lawyer for legal advice.",
              "یہ تجزیہ صرف معلوماتی مقاصد کے لیے ہے۔ قانونی مشورے کے لیے وکیل سے رابطہ کریں۔",
            )}
          />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      {header}

      <div className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
        {/* Animated step indicator */}
        <div className="animate-hero-enter flex items-center gap-3 mb-7">
          {(["document", "language"] as Step[]).map((s, i) => {
            const done = step === "language" && s === "document";
            const active = step === s;
            return (
              <div key={s} className="flex items-center gap-2.5">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                    active
                      ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm scale-105"
                      : done
                        ? "bg-primary/15 text-primary ring-1 ring-primary/30"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span
                  className={`text-xs sm:text-sm hidden sm:inline transition-colors ${
                    active ? "text-foreground font-semibold" : "text-muted-foreground"
                  }`}
                >
                  {t(
                    ["Upload Document", "Choose Language"][i],
                    ["دستاویز اپ لوڈ", "زبان منتخب کریں"][i],
                  )}
                </span>
                {i < 1 && <div className="h-px w-10 bg-border" />}
              </div>
            );
          })}
        </div>

        {/* Step 1: Upload / Paste */}
        {step === "document" && (
          <div
            className="animate-hero-enter grid lg:grid-cols-12 gap-6 items-start"
            style={{ animationDelay: "70ms" }}
          >
            <div className="lg:col-span-8">
              <div className="inline-flex rounded-full border border-border/80 glass-surface p-1 mb-5 shadow-xs">
                {(
                  [
                    ["upload", "Upload File", "فائل اپ لوڈ"],
                    ["paste", "Paste Text", "متن چسپاں"],
                  ] as [Tab, string, string][]
                ).map(([id, en, ur]) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`rounded-full px-5 py-2 text-sm font-medium transition-all duration-200 ${
                      tab === id
                        ? "bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className={lang === "ur" ? "urdu" : ""}>{t(en, ur)}</span>
                  </button>
                ))}
              </div>

              {tab === "upload" ? (
                <div
                  onDrop={handleDrop}
                  onDragEnter={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => !file && fileInputRef.current?.click()}
                  className={`group relative overflow-hidden rounded-3xl border-2 border-dashed p-10 sm:p-14 text-center transition-all duration-300 ${
                    isDragging
                      ? "border-primary bg-primary/10 scale-[1.01] shadow-[var(--shadow-glow)]"
                      : file
                        ? "border-primary/50 bg-primary/[0.06] shadow-[var(--shadow-soft)]"
                        : "border-border/80 glass-surface cursor-pointer hover:border-primary/50"
                  }`}
                >
                  {file ? (
                    <div className="animate-scale-pop">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={file.name}
                          className="mx-auto h-28 w-auto rounded-xl border border-border/70 object-cover shadow-sm"
                        />
                      ) : (
                        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
                          <FileText className="h-7 w-7" />
                        </div>
                      )}
                      <p className="mt-4 font-semibold text-foreground">{file.name}</p>
                      <p className="font-mono text-xs text-muted-foreground mt-1 tabular-nums">
                        {(file.size / 1024).toFixed(0)} KB · {file.type || "unknown type"}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="mt-4 inline-flex items-center rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
                      >
                        {t("Remove file", "فائل ہٹائیں")}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary transition-transform duration-300 ${isDragging ? "-translate-y-1.5 scale-110" : "group-hover:-translate-y-1"}`}
                      >
                        <Upload className="h-7 w-7" />
                      </div>
                      <p
                        className={`mt-4 font-display text-xl sm:text-2xl font-bold ${lang === "ur" ? "urdu" : ""}`}
                      >
                        {t("Drop a PDF or image here", "یہاں پی ڈی ایف یا تصویر رکھیں")}
                      </p>
                      <p
                        className={`mt-2 text-sm text-muted-foreground ${lang === "ur" ? "urdu" : ""}`}
                      >
                        {t(
                          "Supports PDFs and images. Max 10 MB.",
                          "پی ڈی ایف اور تصاویر کی حمایت۔ زیادہ سے زیادہ ١٠ میگابائٹ۔",
                        )}
                      </p>
                      <span className="btn-shimmer mt-6 inline-flex rounded-full bg-[image:var(--gradient-primary)] px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm">
                        {t("Choose file", "فائل منتخب کریں")}
                      </span>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) acceptFile(f);
                      e.target.value = "";
                    }}
                  />
                </div>
              ) : (
                <div className="animate-slide-down rounded-3xl border border-border/80 glass-surface p-6 shadow-[var(--shadow-soft)]">
                  <label
                    className={`block text-sm font-semibold mb-2.5 ${lang === "ur" ? "urdu" : ""}`}
                  >
                    {t("Paste the document text below", "دستاویز کا متن نیچے چسپاں کریں")}
                  </label>
                  <textarea
                    dir="auto"
                    rows={12}
                    value={pasteText}
                    onChange={(e) => setPasteText(e.target.value)}
                    placeholder={t(
                      "Paste the text of the court order, FIR, summons, or legal notice here...",
                      "عدالتی حکم، ایف آئی آر، سمن یا قانونی نوٹس کا متن یہاں چسپاں کریں...",
                    )}
                    className={`w-full rounded-2xl border border-input bg-background/85 p-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all ${lang === "ur" ? "urdu" : ""}`}
                  />
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setStep("language")}
                  disabled={!canProceed}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[image:var(--gradient-primary)] px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-glow)] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all"
                >
                  {t("Next: Choose Language", "اگلا: زبان منتخب کریں")}
                  <ChevronRight className="rtl:rotate-180 h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Sidebar: extracted highlights */}
            <aside className="lg:col-span-4 space-y-3">
              {[
                { en: "Plain-language summary", ur: "سادہ زبان میں خلاصہ" },
                { en: "Key dates & deadlines", ur: "اہم تاریخیں اور آخری تاریخ" },
                { en: "Risk flags & warnings", ur: "خطرات اور انتباہات" },
                {
                  en: "Laws it mentions, from their official text",
                  ur: "مذکور قوانین، سرکاری متن سے",
                },
              ].map((x, idx) => (
                <div
                  key={x.en}
                  style={{ animationDelay: `${idx * 65}ms` }}
                  className="animate-hero-enter rounded-2xl border border-border/80 glass-surface p-4 flex items-start gap-3"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
                    <FileText className="h-4 w-4" />
                  </span>
                  <p className={`text-sm font-medium pt-1 ${lang === "ur" ? "urdu" : ""}`}>
                    {t(x.en, x.ur)}
                  </p>
                </div>
              ))}
            </aside>
          </div>
        )}

        {/* Step 2: Language selection */}
        {step === "language" && (
          <div className="animate-hero-enter max-w-3xl">
            <p
              className={`flex items-center gap-2 text-sm text-muted-foreground mb-6 ${lang === "ur" ? "urdu" : ""}`}
            >
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              {t(
                "Choose the language for your document analysis.",
                "دستاویز کے تجزیے کی زبان منتخب کریں۔",
              )}
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  val: "en" as LangChoice,
                  glyph: "Aa",
                  label: "English",
                  sub: "Analysis in English only",
                },
                { val: "ur" as LangChoice, glyph: "ا ب", label: "اردو", sub: "صرف اردو میں تجزیہ" },
                {
                  val: "both" as LangChoice,
                  glyph: "Aa · ا ب",
                  label: "Both / دونوں",
                  sub: "English + Urdu analysis",
                },
              ].map((opt) => {
                const selected = selectedLang === opt.val;
                return (
                  <button
                    key={opt.val}
                    onClick={() => {
                      setSelectedLang(opt.val);
                      handleAnalyze(opt.val);
                    }}
                    disabled={isLoading}
                    className={`card-interactive rounded-3xl border-2 p-6 text-center transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                      selected
                        ? "border-primary bg-primary/10 shadow-[var(--shadow-glow)]"
                        : "border-border/80 glass-surface hover:border-primary/50"
                    }`}
                  >
                    <span className="inline-flex rounded-full bg-primary/12 px-3 py-1 font-mono text-xs font-semibold text-primary mb-3">
                      {opt.glyph}
                    </span>
                    <p
                      className={`text-xl font-bold mb-1.5 ${opt.val === "ur" ? "urdu" : "font-display"}`}
                    >
                      {opt.label}
                    </p>
                    <p className="text-sm text-muted-foreground">{opt.sub}</p>
                    {isLoading && selected && (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto mt-3 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>

            {isLoading && <AnalysisProgress mode="document" />}

            <div className="mt-6">
              <button
                onClick={() => setStep("document")}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-full border border-border/80 glass-surface px-5 py-2 text-sm font-medium hover:bg-muted/70 transition disabled:opacity-50"
              >
                <ChevronLeft className="rtl:rotate-180 h-4 w-4" />
                {t("Back", "واپس")}
              </button>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
