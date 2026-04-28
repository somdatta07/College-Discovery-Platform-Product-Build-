import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CollegeCard } from "@/components/CollegeCard";
import type { Tables } from "@/integrations/supabase/types";

type College = Tables<"colleges">;

const PAGE_SIZE = 9;

export const Route = createFileRoute("/colleges")({
  head: () => ({
    meta: [
      { title: "Browse Colleges — Cohort" },
      {
        name: "description",
        content: "Search and filter India's top colleges by name, location, course, and fees.",
      },
    ],
  }),
  component: Colleges,
});

function Colleges() {
  const [all, setAll] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [state, setState] = useState("");
  const [course, setCourse] = useState("");
  const [maxFees, setMaxFees] = useState<number>(2500000);
  const [page, setPage] = useState(1);

  useEffect(() => {
    supabase
      .from("colleges")
      .select("*")
      .order("rating", { ascending: false })
      .then(({ data }) => {
        setAll(data ?? []);
        setLoading(false);
      });
  }, []);

  const states = useMemo(
    () => Array.from(new Set(all.map((c) => c.state))).sort(),
    [all],
  );

  const courses = useMemo(
    () => Array.from(new Set(all.flatMap((c) => c.courses))).sort(),
    [all],
  );

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();

    return all.filter(
      (c) =>
        (!ql ||
          c.name.toLowerCase().includes(ql) ||
          c.location.toLowerCase().includes(ql)) &&
        (!state || c.state === state) &&
        (!course ||
          c.courses.some((x) => x.toLowerCase().includes(course.toLowerCase()))) &&
        c.fees <= maxFees,
    );
  }, [all, q, state, course, maxFees]);

  useEffect(() => setPage(1), [q, state, course, maxFees]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasFilters = q || state || course || maxFees < 2500000;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-border/60 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Browse colleges
          </h1>

          <p className="mt-2 text-muted-foreground">
            {loading
              ? "Loading…"
              : `${all.length} institutes • ${filtered.length} match your filters`}
          </p>

          <div className="mt-6 grid gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search college or city…"
                className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-accent"
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-accent"
            >
              <option value="">All courses</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 rounded-md border border-input bg-background px-3 py-2.5 text-sm">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
              <span className="whitespace-nowrap text-muted-foreground">Max fees</span>

              <input
                type="range"
                min={50000}
                max={2500000}
                step={50000}
                value={maxFees}
                onChange={(e) => setMaxFees(Number(e.target.value))}
                className="w-32 accent-[var(--accent)]"
              />

              <span className="font-medium tabular-nums">
                ₹{(maxFees / 100000).toFixed(1)}L
              </span>
            </div>
          </div>

          {hasFilters && (
            <button
              onClick={() => {
                setQ("");
                setState("");
                setCourse("");
                setMaxFees(2500000);
              }}
              className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" /> Clear filters
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
            <p className="font-serif text-2xl">No colleges match your filters</p>
            <p className="mt-1 text-sm text-muted-foreground">Try widening your search.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((c) => (
                <CollegeCard key={c.id} c={c} />
              ))}
            </div>

            {page < pageCount && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-6 py-2.5 text-sm font-medium transition hover:border-accent"
                >
                  Load more ({filtered.length - visible.length} remaining)
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-12 text-center text-sm text-muted-foreground">
          Ready to choose?{" "}
          <Link
            to="/compare"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Open compare →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
