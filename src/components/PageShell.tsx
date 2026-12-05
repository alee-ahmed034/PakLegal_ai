import type { ReactNode } from "react";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { ChatWidget } from "./ChatWidget";
import { Toaster } from "sonner";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientBackdrop />
      <SiteHeader />
      <main className="flex-1 relative">{children}</main>
      <SiteFooter />
      <Toaster richColors position="top-center" />
      <ChatWidget />
    </div>
  );
}
