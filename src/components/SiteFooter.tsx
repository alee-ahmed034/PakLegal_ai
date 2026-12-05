import { Link } from "@tanstack/react-router";
import { Scale, ShieldCheck, ArrowUpRight } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { LAWS } from "@/lib/rag/laws";

export function SiteFooter() {
  const { t, lang } = useLang();
  const ur = lang === "ur" ? "urdu" : "";

  return (
    <footer className="relative mt-24 border-t border-border/60 glass-subtle">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid gap-8 md:grid-cols-12 items-start">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm">
                <Scale className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                PakLegal <span className="text-primary">AI</span>
              </span>
            </Link>
            <p className={`mt-3 max-w-md text-sm text-muted-foreground leading-relaxed ${ur}`}>
              {t(
                "Free legal aid for every Pakistani citizen. PakLegal AI is an information tool, not a substitute for a qualified lawyer.",
                "ہر پاکستانی شہری کے لیے مفت قانونی مدد۔ پاک لیگل اے آئی صرف معلومات فراہم کرتا ہے، یہ کسی مستند وکیل کا متبادل نہیں ہے۔",
              )}
            </p>
          </div>

          <div className="md:col-span-3">
            <p
              className={`text-xs font-semibold uppercase tracking-wider text-foreground mb-3 ${ur ? "urdu normal-case" : ""}`}
            >
              {t("Workspace", "سہولیات")}
            </p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/incident"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  {t("Describe Your Incident", "اپنا واقعہ بیان کریں")}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  to="/translator"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  {t("Document Explainer", "دستاویز کی وضاحت")}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              </li>
              <li>
                <Link
                  to="/law"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  {t("Search the Law", "قانون تلاش کریں")}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p
              className={`text-xs font-semibold uppercase tracking-wider text-foreground mb-3 ${ur ? "urdu normal-case" : ""}`}
            >
              {t("Official Codes Indexed", "شامل سرکاری قوانین")}
            </p>
            <div className="flex flex-wrap gap-2">
              {LAWS.map((l) => (
                <Link
                  key={l.id}
                  to="/law"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
                >
                  <ShieldCheck className="h-3 w-3 text-primary" />
                  {t(l.shortName, l.urduName)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border/60 flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} PakLegal AI</p>
          <p className={ur}>
            {t(
              "Grounded in Pakistan Code • Legal information only",
              "پاکستان کوڈ پر مبنی • صرف قانونی معلومات",
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
