import { ReactNode } from "react";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";
import { RadarProgrammeBanner } from "@/components/radar/RadarProgrammeBanner";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 pt-16">
        <RadarProgrammeBanner />
        {children}
      </main>
      <Footer />
    </div>
  );
}
