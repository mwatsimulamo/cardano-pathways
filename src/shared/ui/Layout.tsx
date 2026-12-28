import type { ReactNode } from "react";
import { Header } from "@/shared/ui/Header";
import { Footer } from "@/shared/ui/Footer";
import { BackToTop } from "@/shared/ui/BackToTop";
import { ScrollToHash } from "@/app/ScrollToHash";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToHash />
      <Header />
      <main id="main-content" className="surface-canvas flex-1 pb-16 sm:pb-24">
        {children}
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
