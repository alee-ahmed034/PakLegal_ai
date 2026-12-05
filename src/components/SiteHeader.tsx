import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Scale,
  Languages,
  Menu,
  X,
  Sun,
  Moon,
  Home,
  MessageSquareText,
  FileText,
  Search,
} from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useTheme } from "@/hooks/useTheme";

const NAV = [
  { to: "/", en: "Home", ur: "ہوم", icon: Home },
  {
    to: "/incident",
    en: "Describe Incident",
    ur: "واقعہ بیان کریں",
    icon: MessageSquareText,
  },
  { to: "/translator", en: "Document AI", ur: "دستاویز کی وضاحت", icon: FileText },
  { to: "/law", en: "Law Explorer", ur: "قانون تلاش", icon: Search },
] as const;

export function SiteHeader() {
  const { lang, setLang, t } = useLang();
  const { theme, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const pathname = useLocation({ select: (l) => l.pathname });

  // Close the mobile menu after navigating.
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const y = window.scrollY;
      const isScrolled = y > 10;
      setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
      if (progressRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }
    };
    const onScroll = () => {
      if (rafId === null) rafId = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Top scroll progress indicator (GPU scaleX, zero React re-renders on scroll) */}
      <div
        className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-transparent"
        aria-hidden="true"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-primary via-primary-glow to-accent will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <header className="sticky top-3 z-40 px-3 sm:px-6 transition-all duration-300">
        <div
          className={`mx-auto flex h-14 sm:h-15 max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 transition-all duration-300 ${
            menuOpen ? "rounded-2xl" : "rounded-full"
          } border ${
            scrolled
              ? "border-border/90 glass-nav shadow-[var(--shadow-elevated)]"
              : "border-border/70 glass-nav shadow-[var(--shadow-soft)]"
          }`}
        >
          <Link to="/" className="flex items-center gap-2.5 group shrink-0 ps-1">
            <span className="relative grid h-9 w-9 place-items-center rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
              <Scale className="h-4 w-4" />
              <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/25" />
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <span>
                PakLegal <span className="text-primary">AI</span>
              </span>
              <span className="hidden xl:inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
                PK·LAW
              </span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label={t("Main", "مرکزی")}>
            {NAV.map((n) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  activeOptions={{ exact: true }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all duration-200 ${lang === "ur" ? "urdu leading-normal" : ""}`}
                  activeProps={{
                    className: `inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm rounded-full text-primary-foreground bg-[image:var(--gradient-primary)] font-semibold shadow-sm ${lang === "ur" ? "urdu leading-normal" : ""}`,
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t(n.en, n.ur)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggle}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background/60 text-muted-foreground hover:text-foreground hover:border-primary/40 hover:bg-muted/70 transition-all duration-200 active:scale-95"
              aria-label={
                theme === "dark"
                  ? t("Switch to light mode", "لائٹ موڈ پر جائیں")
                  : t("Switch to dark mode", "ڈارک موڈ پر جائیں")
              }
              title={theme === "dark" ? t("Light mode", "لائٹ موڈ") : t("Dark mode", "ڈارک موڈ")}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-accent" />
              ) : (
                <Moon className="h-4 w-4 text-primary" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "ur" : "en")}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/60 px-3.5 py-1.5 text-xs sm:text-sm font-medium hover:border-primary/40 hover:bg-muted/70 transition-all duration-200 active:scale-95"
              aria-label={lang === "en" ? "Switch to Urdu" : "انگریزی میں تبدیل کریں"}
            >
              <Languages className="h-3.5 w-3.5 text-primary" />
              <span>{lang === "en" ? "اردو" : "English"}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background/60 hover:bg-muted transition-colors"
              aria-label={
                menuOpen ? t("Close menu", "مینو بند کریں") : t("Open menu", "مینو کھولیں")
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            id="mobile-nav"
            className="animate-slide-down lg:hidden mx-auto max-w-7xl mt-2 rounded-2xl border border-border/80 glass-nav shadow-[var(--shadow-elevated)]"
            aria-label={t("Main", "مرکزی")}
          >
            <div className="p-2.5 grid gap-1">
              {NAV.map((n) => {
                const Icon = n.icon;
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    activeOptions={{ exact: true }}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-all ${lang === "ur" ? "urdu" : ""}`}
                    activeProps={{
                      className: `flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm text-primary-foreground bg-[image:var(--gradient-primary)] font-semibold shadow-sm ${lang === "ur" ? "urdu" : ""}`,
                    }}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {t(n.en, n.ur)}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
