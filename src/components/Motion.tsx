import { useEffect, useRef, useState, type ReactNode } from "react";

type Direction = "up" | "down" | "left" | "right" | "none";

const HIDDEN_CLASS: Record<Direction, string> = {
  up: "reveal-hidden-up",
  down: "reveal-hidden-down",
  left: "reveal-hidden-left",
  right: "reveal-hidden-right",
  none: "reveal-hidden-none",
};

/**
 * Progressive scroll-reveal container. Renders visibly on SSR and for elements
 * already near the viewport, while smoothly revealing below-the-fold sections
 * as they scroll into view.
 */
export function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  direction?: Direction;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"initial" | "hidden" | "visible">("initial");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.94) {
      setState("visible");
      return;
    }

    setState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("visible");
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" },
    );
    observer.observe(el);

    const fallback = window.setTimeout(() => setState("visible"), 1800 + delay);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [delay]);

  const animClass =
    state === "hidden" ? HIDDEN_CLASS[direction] : state === "visible" ? "reveal-visible" : "";

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal-base ${animClass} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Counts smoothly up to `value` when scrolled into view.
 */
export function AnimatedNumber({
  value,
  duration = 950,
  className = "",
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || startedRef.current) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    const startAnimation = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(value * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };

      setDisplay(0);
      requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver === "undefined") {
      startAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display.toLocaleString()}
    </span>
  );
}

/**
 * Pointer-tracking spotlight card: casts a soft luminous radial glow under the cursor
 * using direct DOM style updates inside requestAnimationFrame (zero React re-renders).
 */
export function SpotlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const glowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const glow = glowRef.current;
      if (!glow) return;
      const rect = target.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      glow.style.background = `radial-gradient(420px circle at ${x}% ${y}%, color-mix(in oklch, var(--primary) 16%, transparent), transparent 65%)`;
      glow.style.opacity = "1";
    });
  };

  const handleLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (glowRef.current) glowRef.current.style.opacity = "0";
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/**
 * Subtle pointer-reactive 3D tilt frame for interactive showcase cards
 * using direct DOM transform updates inside requestAnimationFrame (zero React re-renders).
 */
export function TiltFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = frameRef.current;
      if (!el) return;
      const rect = target.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1200px) rotateX(${-y * 4.5}deg) rotateY(${x * 5.5}deg)`;
    });
  };

  const handleLeave = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    if (frameRef.current) {
      frameRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg)";
    }
  };

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: "perspective(1200px) rotateX(0deg) rotateY(0deg)",
        transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/**
 * Dynamic animated audio equalizer spectrum displayed during voice recording.
 */
export function VoiceWaveform({ active = true }: { active?: boolean }) {
  const heights = [36, 70, 52, 92, 64, 100, 48, 84, 62, 95, 50, 78, 42, 72, 88, 56];
  return (
    <div className="flex items-center gap-[3px] h-7 px-1" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            height: `${h}%`,
            animationDelay: `${(i % 7) * 95}ms`,
            animationDuration: `${640 + (i % 5) * 120}ms`,
          }}
          className={`w-[3px] rounded-full transition-colors ${
            active ? "bg-red-500 animate-wave-bar" : "bg-primary/70 animate-pulse"
          }`}
        />
      ))}
    </div>
  );
}
