import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Scale, X, Trophy, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useCompare } from "@/hooks/useCompare";
import { formatINR } from "@/components/CollegeCard";
import type { Tables } from "@/integrations/supabase/types";

type College = Tables<"colleges">;

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare Colleges — Cohort" },
      {
        name: "description",
        content: "Side-by-side comparison of fees, placements, ratings, and cutoffs.",
      },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const { ids, remove, clear } = useCompare();
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ids.length === 0) {
      setColleges([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    supabase
      .from("colleges")
      .select("*")
      .in("id", ids)
      .then(({ data }) => {
        const map = new Map((data ?? []).map((c) => [c.id, c]));
        setColleges(ids.map((id) => map.get(id)).filter(Boolean) as College[]);
        setLoading(false);
      });
  }, [ids]);

  if (ids.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />

        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/15">
            <Scale className="h-8 w-8 text-foreground" />
          </div>

          <h1 className="mt-6 font-serif text-4xl font-semibold">
            No colleges to compare yet
          </h1>

          <p className="mt-3 text-muted-foreground">
            Add up to 4 colleges from the listings to see them side-by-side.
          </p>

          <Link
            to="/colleges"
            className="mt-8 inline-flex rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Browse colleges
          </Link>
        </div>

        <SiteFooter />
      </div>
    );
  }

  const best =
    colleges.length > 1
      ? {
          feesIdx: minIdx(colleges.map((c) => c.fees)),
          ratingIdx: maxIdx(colleges.map((c) => c.rating)),
          placementIdx: maxIdx(colleges.map((c) => c.placement_percentage)),
          packageIdx: maxIdx(colleges.map((c) => c.avg_package_lpa)),
        }
      : null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <section className="border-b border-border/60 bg-secondary/30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 py-10">
          <div>
            <h1 className="font-serif text-4xl font-semibold tracking-tight">
              Compare colleges
            </h1>
            <p className="mt-1 text-muted-foreground">{ids.length} of 4 selected</p>
          </div>

          <button
            onClick={clear}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-4 py-2 text-sm transition hover:border-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" /> Clear all
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        {loading ? (
          <div className="h-96 animate-pulse rounded-xl bg-muted" />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-card">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="w-44 border-b border-border bg-secondary/40 p-4 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Attribute
                  </th>

                  {colleges.map((c) => (
                    <th
                      key={c.id}
                      className="border-b border-l border-border bg-secondary/40 p-4 text-left align-top"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to="/colleges/$slug"
                          params={{ slug: c.slug }}
                          className="font-serif text-lg font-semibold leading-tight text-foreground hover:text-primary"
                        >
                          {c.name}
                        </Link>

                        <button
                          onClick={() => remove(c.id)}
                          aria-label="Remove"
                          className="rounded p-1 text-muted-foreground hover:bg-background hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 text-xs font-normal text-muted-foreground">
                        {c.location}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                <Row label="Type" values={colleges.map((c) => c.type)} />
                <Row label="State" values={colleges.map((c) => c.state)} />
                <Row
                  label="Annual Fees"
                  values={colleges.map((c) => formatINR(c.fees))}
                  winnerIdx={best?.feesIdx}
                  winnerLabel="Lowest"
                />
                <Row
                  label="Rating"
                  values={colleges.map((c) => `${c.rating.toFixed(1)} / 5`)}
                  winnerIdx={best?.ratingIdx}
                  winnerLabel="Highest"
                />
                <Row
                  label="Placement %"
                  values={colleges.map((c) => `${c.placement_percentage}%`)}
                  winnerIdx={best?.placementIdx}
                  winnerLabel="Highest"
                />
                <Row
                  label="Avg. Package"
                  values={colleges.map((c) => `₹${c.avg_package_lpa} LPA`)}
                  winnerIdx={best?.packageIdx}
                  winnerLabel="Highest"
                />
                <Row
                  label="Established"
                  values={colleges.map((c) => String(c.established ?? "—"))}
                />
                <Row
                  label="Exams Accepted"
                  values={colleges.map((c) => c.exams_accepted.join(", ") || "—")}
                />
                <Row
                  label="Top Courses"
                  values={colleges.map((c) => c.courses.slice(0, 3).join(", "))}
                />
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <Link
            to="/colleges"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            ← Add more colleges to compare
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Row({
  label,
  values,
  winnerIdx,
  winnerLabel,
}: {
  label: string;
  values: string[];
  winnerIdx?: number;
  winnerLabel?: string;
}) {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="bg-secondary/20 p-4 font-medium text-muted-foreground">
        {label}
      </td>

      {values.map((v, i) => (
        <td
          key={i}
          className={`border-l border-border p-4 align-top ${
            i === winnerIdx ? "bg-accent/10" : ""
          }`}
        >
          <div className="flex items-center gap-2">
            <span className="font-medium">{v}</span>

            {i === winnerIdx && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">
                <Trophy className="h-3 w-3" />
                {winnerLabel}
              </span>
            )}
          </div>
        </td>
      ))}
    </tr>
  );
}

function minIdx(arr: number[]) {
  let i = 0;
  for (let j = 1; j < arr.length; j++) if (arr[j] < arr[i]) i = j;
  return i;
}

function maxIdx(arr: number[]) {
  let i = 0;
  for (let j = 1; j < arr.length; j++) if (arr[j] > arr[i]) i = j;
  return i;
}
