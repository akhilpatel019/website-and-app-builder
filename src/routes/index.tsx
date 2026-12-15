import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { Pause, Play } from "lucide-react";
import { Suspense, lazy, useState, useSyncExternalStore } from "react";

import logo from "@/assets/sand-cast-logo.png.asset.json";
import { CompanyName } from "@/components/CompanyName";
import { ContactDetails } from "@/components/ContactDetails";
import { SocialLinks } from "@/components/SocialLinks";

const TITLE = "Sand-Cast Industries | New website coming soon";
const DESCRIPTION =
  "Sand-Cast Industries, manufacturer and exporter of earthing, lightning protection and grounding products, is launching a new website soon.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// The 3D scene needs the browser, so it loads only there.
const LightningScene = lazy(() => import("@/components/lightning/LightningScene"));

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function Index() {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !prefersReducedMotion;
  const [strikes, setStrikes] = useState(0);

  return (
    <main className="relative min-h-svh overflow-hidden bg-background text-foreground">
      <div
        aria-hidden
        className="fixed inset-x-0 bottom-0 h-[62svh] [mask-image:linear-gradient(to_bottom,transparent,black_32%)] md:inset-0 md:h-auto md:[mask-image:none]"
      >
        <ClientOnly fallback={null}>
          <Suspense fallback={null}>
            <LightningScene playing={playing} onStrike={() => setStrikes((n) => n + 1)} />
          </Suspense>
        </ClientOnly>
      </div>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 hidden bg-linear-to-r from-background/95 via-background/55 via-40% to-transparent to-65% md:block"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 h-40 bg-linear-to-t from-background/80 to-transparent"
      />

      <div className="relative z-10 mx-auto flex min-h-svh max-w-7xl flex-col px-6 py-7 md:px-12 md:py-10">
        <header>
          <img
            src={logo.url}
            alt="Sand-Cast Industries"
            width={226}
            height={70}
            fetchPriority="high"
            className="h-12 w-auto md:h-14"
          />
        </header>

        <section className="flex flex-1 flex-col justify-start pt-10 pb-10 md:max-w-xl md:justify-center md:pt-8">
          <p className="flex items-center gap-3 text-xs font-medium tracking-[0.32em] text-copper uppercase">
            <span className="h-px w-10 bg-copper" aria-hidden />
            New website
          </p>
          <CompanyName strikes={strikes} />
          <p className="mt-4 font-display text-4xl leading-none font-medium sm:text-5xl">
            Coming <em className="text-primary">Soon</em>
          </p>
          <p className="mt-4 font-display text-xl leading-snug text-foreground/90 md:text-2xl">
            Power, safely brought to earth.
          </p>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted-foreground md:text-base">
            Sand-Cast Industries is an ISO 9001:2015 certified manufacturer and exporter of
            earthing, lightning protection and grounding products. We are building a new website to
            make it easier to explore our range and reach our team.
          </p>
        </section>

        <footer className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-6 border-t border-border pt-6">
          <ContactDetails />
          <div className="min-w-0">
            <p className="mb-3 text-xs tracking-[0.24em] text-muted-foreground uppercase">
              Follow us
            </p>
            <SocialLinks />
          </div>
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            aria-pressed={!playing}
            className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-background/40 px-3.5 sm:px-4 text-xs tracking-wide text-foreground/80 backdrop-blur-sm transition-colors hover:border-primary hover:text-primary focus-visible:border-primary focus-visible:text-primary focus-visible:outline-hidden"
          >
            {playing ? (
              <Pause className="size-3.5" aria-hidden />
            ) : (
              <Play className="size-3.5" aria-hidden />
            )}
            <span className="sr-only sm:not-sr-only">
              {playing ? "Pause lightning" : "Play lightning"}
            </span>
          </button>
        </footer>
      </div>
    </main>
  );
}
