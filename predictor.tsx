import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { Target, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CollegeCard } from "@/components/CollegeCard";
import type { Tables } from "@/integrations/supabase/types";

type College = Tables<"colleges">;

const EXAMS = [
  {
    id: "JEE Main",
    label: "JEE Main / Advanced",
    placeholder: "Your rank (e.g. 1500)",
    unit: "Rank",
  },
  {
    id: "NEET",
    label: "NEET",
    placeholder: "Your rank (e.g. 200)",
    unit: "Rank",
  },
  {
    id: "CAT",
    label: "CAT",
    placeholder: "Your percentile (e.g. 98.5)",
    unit: "%ile",
  },
] as const;

type Exam = (typeof EXAMS)[number]["id"];

export const Route = createFileRoute("/predictor")({
  head: () => ({
    meta: [
      { title: "Rank Predictor — Cohort" },
      {
        name: "description",
        content:
          "Enter your JEE, NEET or CAT score and see colleges you can realistically target.",
      },
    ],
  }),
  component: Predictor,
});

function Predictor() {
  const [exam, setExam] = useState<Exam>("JEE Main");
  const [score, setScore] = useState("");
  const [results, setResults] = useState<College[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function predict(e: FormEvent) {
    e.preventDefault();

    const s = Number(score);
    if (Number.isNaN(s) || s <= 0) return;

    setLoading(true);

    const { data } = await supabase.from("colleges").select("*");
    const all = data ?? [];

    const matches = all.filter((c) => {
      if (
        !c.exams_accepted.includes(exam) &&
        !(exam === "JEE Main" && c.exams_accepted.includes("JEE Advanced"))
      ) {
        return false;
      }

      if (exam === "JEE Main") {
        return c.cutoff_jee_main !== null && s <= c.cutoff_jee_main;
      }

      if (exam === "NEET") {
        return c.cutoff_neet !== null && s <= c.cutoff_neet;
      }

      if (exam === "CAT") {
        return c.cutoff_cat_percentile !== null && s >= Number(c.cutoff_cat_percentile);
      }

      return false;
    });

    matches.sort((a, b) => b.rating - a.rating);

    setResults(matches);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-border/60 bg-gradient-hero text-primary-foreground">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/90 text-accent-foreground">
            <Target className="h-6 w-6" />
          </div>

          <h1 className="mt-5 font-serif text-4xl font-semibold tracking-tight sm:text-5xl">
            Rank Predictor
          </h1>

          <p className="mt-3 text-base opacity-90">
            See which colleges you can realistically target based on your exam score.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10">
        <form
          onSubmit={predict}
          className="rounded-xl border border-border bg-card p-6 shadow-card"
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Exam
              </label>

              <select
                value={exam}
                onChange={(e) => {
                  setExam(e.target.value as Exam);
                  setResults(null);
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-accent"
              >
                {EXAMS.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {EXAMS.find((e) => e.id === exam)?.unit}
              </label>

              <input
                type="number"
                step="0.01"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder={EXAMS.find((e) => e.id === exam)?.placeholder}
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none transition focus:border-accent"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading || !score}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? "Predicting…" : "Predict"}
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            Predictions use indicative cutoffs from prior admission cycles. Actual results may
            vary.
          </p>
        </form>

        {results !== null && (
          <div className="mt-10">
            <h2 className="font-serif text-2xl font-semibold">
              {results.length === 0
                ? "No matches found"
                : `${results.length} colleges you can target`}
            </h2>

            {results.length === 0 ? (
              <p className="mt-2 text-muted-foreground">
                Try a different exam or score, or{" "}
                <Link to="/colleges" className="text-foreground underline">
                  browse all colleges
                </Link>
                .
              </p>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((c) => (
                  <CollegeCard key={c.id} c={c} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      <SiteFooter />
    </div>
  );
}
