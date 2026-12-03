import { createFileRoute } from "@tanstack/react-router";

import { DownloadSection } from "../components/download-section";
import { FaqsSection } from "../components/faqs-section";
import { FeatureSection } from "../components/feature-section";
import { Footer } from "../components/footer";
import { Header } from "../components/header";
import { HeroSection } from "../components/hero";

export const Route = createFileRoute("/")({
  // Landing keeps display fonts even in the desktop shell (editor stays system UI).
  head: () => ({
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Syne:wght@600;700;800&display=swap",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="landing flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <section className="py-24 md:py-32">
          <FeatureSection />
        </section>
        <DownloadSection />
        <section className="pb-24 md:pb-32">
          <FaqsSection />
        </section>
      </main>
      <Footer />
    </div>
  );
}
