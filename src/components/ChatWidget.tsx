import { useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { MessageCircle, X, Bot, RotateCcw, ArrowRight, Sparkles } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useLegalChat } from "@/hooks/useLegalChat";
import { ChatThread } from "@/components/ChatThread";

const SUGGESTIONS = [
  { en: "What are my rights if I'm arrested?", ur: "گرفتاری پر میرے کیا حقوق ہیں؟" },
  {
    en: "Can the police refuse to register my FIR?",
    ur: "کیا پولیس میری ایف آئی آر درج کرنے سے انکار کر سکتی ہے؟",
  },
  { en: "What is the punishment for a bounced cheque?", ur: "چیک باؤنس ہونے کی سزا کیا ہے؟" },
  { en: "What is Section 420 PPC?", ur: "دفعہ ٤٢٠ تعزیرات پاکستان کیا ہے؟" },
];

// Floating "quick question" chat, available on every page except the incident page
// (which has its own follow-up chat).
export function ChatWidget() {
  const { t, lang } = useLang();
  const pathname = useLocation({ select: (l) => l.pathname });
  const [open, setOpen] = useState(false);
  const chat = useLegalChat();

  if (pathname === "/incident") return null;

  return (
    <>
      {open && (
        <div
          className="animate-scale-pop origin-bottom-right fixed bottom-24 right-4 sm:right-6 z-50 w-[min(92vw,395px)] flex flex-col rounded-2xl border border-border/80 glass-nav shadow-[var(--shadow-elevated)] overflow-hidden"
          style={{ height: "min(610px, calc(100vh - 120px))" }}
        >
          <div className="relative flex items-center justify-between gap-3 bg-[image:var(--gradient-primary)] px-4 py-3.5 text-primary-foreground flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 w-9 rounded-xl bg-white/18 ring-1 ring-white/25 flex items-center justify-center">
                <Bot className="h-4 w-4" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none flex items-center gap-1.5">
                  {t("Quick legal question", "فوری قانونی سوال")}
                </p>
                <p className="text-xs opacity-85 mt-1">
                  {t("Answers cite Pakistani law", "جوابات پاکستانی قانون کے حوالے سے")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {chat.messages.length > 0 && (
                <button
                  onClick={chat.reset}
                  className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                  title={t("Clear chat", "چیٹ صاف کریں")}
                  aria-label={t("Clear chat", "چیٹ صاف کریں")}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                aria-label={t("Close", "بند کریں")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <ChatThread
            chat={chat}
            scrollable
            placeholder={t("Type your question…", "اپنا سوال لکھیں…")}
            emptyState={
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pb-1">
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span className={lang === "ur" ? "urdu" : ""}>
                    {t(
                      "Try a question below or type your own",
                      "نیچے سے سوال چنیں یا اپنا سوال لکھیں",
                    )}
                  </span>
                </div>
                {SUGGESTIONS.map((s, idx) => (
                  <button
                    key={s.en}
                    onClick={() => chat.send(t(s.en, s.ur))}
                    style={{ animationDelay: `${idx * 55}ms` }}
                    className={`animate-slide-down group w-full flex items-center justify-between gap-2 text-start rounded-xl border border-border/80 bg-card/85 px-3.5 py-2.5 text-xs hover:border-primary/50 hover:bg-primary/5 hover:translate-x-0.5 transition-all ${lang === "ur" ? "urdu" : ""}`}
                  >
                    <span>{t(s.en, s.ur)}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary rtl:rotate-180 transition-colors" />
                  </button>
                ))}
              </div>
            }
          />
        </div>
      )}

      <div className="fixed bottom-6 right-4 sm:right-6 z-50">
        {!open && (
          <span
            className="pointer-events-none absolute inset-0 rounded-full bg-primary/40 animate-pulse-ring"
            aria-hidden="true"
          />
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          className="relative h-14 w-14 rounded-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-[var(--shadow-glow)] hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center ring-1 ring-white/25"
          aria-label={t("Open Legal Chat", "قانونی چیٹ کھولیں")}
        >
          {open ? (
            <X className="h-6 w-6 transition-transform duration-200 rotate-0" />
          ) : (
            <MessageCircle className="h-6 w-6 transition-transform duration-200" />
          )}
        </button>
      </div>
    </>
  );
}
