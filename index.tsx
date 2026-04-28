import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight, Search, Scale, Target, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cohort — Find & Compare India's Top Colleges" },
      {
        name: "description",
        content:
          "Discover, compare, and decide. Search top engineering, medical, and management colleges with real fees, placements, and cutoffs.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-background/10"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/85 to-background"
          aria-hidden
        />
        <div className="relative mx-auto max-w-7xl px-4 pt-24 pb-28 sm:pt-32 sm:pb-36">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium uppercase tracking-wider text-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              India's college decision platform
            </span>

            <h1 className="mt-6 font-serif text-5xl font-semibold leading-[1.05] tracking-tight text-foreground sm:text-7xl">
              Choose your future
              <span className="block text-accent">with clarity.</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Search, compare, and decide between India's top engineering, medical, and
              management colleges — backed by real fees, placement data, and entrance cutoffs.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link
                to="/colleges"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
              >
                Explore colleges <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/predictor"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition hover:border-accent"
              >
                Try the predictor
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Feature
            icon={<Search className="h-5 w-5" />}
            title="Smart search"
            desc="Filter by location, fees, and course across 24+ top institutes."
          />
          <Feature
            icon={<BookOpen className="h-5 w-5" />}
            title="Detailed pages"
            desc="Courses, placements, cutoffs, and an honest overview."
          />
          <Feature
            icon={<Scale className="h-5 w-5" />}
            title="Side-by-side compare"
            desc="Decide with confidence — up to 4 colleges at a glance."
          />
          <Feature
            icon={<Target className="h-5 w-5" />}
            title="Rank predictor"
            desc="Enter your JEE, NEET or CAT score to see eligible colleges."
          />
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-card">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/15 text-foreground">
        {icon}
      </div>
      <h3 className="mt-4 font-serif text-xl font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
