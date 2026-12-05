/**
 * Atmospheric architectural backdrop with fine hairline grid and aurora glows.
 * Uses CSS radial gradients instead of expensive runtime blur filters for smooth 60fps scrolling.
 */
export function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0 bg-grid-architectural opacity-65 dark:opacity-50"
        style={{
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 10%, black 20%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 70% at 50% 10%, black 20%, transparent 100%)",
        }}
      />
      <div
        className="absolute -top-44 start-[4%] h-[580px] w-[580px] rounded-full opacity-90"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--primary) 22%, transparent) 0%, transparent 68%)",
        }}
      />
      <div
        className="absolute top-[12%] -end-36 h-[520px] w-[520px] rounded-full opacity-85"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--accent) 16%, transparent) 0%, transparent 68%)",
        }}
      />
      <div
        className="absolute -bottom-48 start-[30%] h-[500px] w-[500px] rounded-full opacity-85"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklch, var(--primary) 16%, transparent) 0%, transparent 68%)",
        }}
      />
    </div>
  );
}
