import type { ScoreResult } from "../api/types";

const CATEGORY_LABELS: Record<string, string> = {
  keyword_coverage: "Keyword coverage",
  domain_alignment: "Domain alignment",
  quantified_impact: "Quantified impact",
  ats_parseability: "ATS parseability",
  education_experience: "Education & experience",
};

function ringColor(ratio: number): string {
  if (ratio >= 0.9) return "text-green-500";
  if (ratio >= 0.7) return "text-amber-500";
  return "text-red-500";
}

export function ScoreCard({ score }: { score: ScoreResult }) {
  const overallRatio = score.overall / score.pass_threshold;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-6 flex items-center gap-4">
        <div className={`text-4xl font-bold ${ringColor(overallRatio)}`}>
          {Math.round(score.overall)}
        </div>
        <div>
          <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            Overall ATS fit score
          </div>
          <div className="text-xs text-neutral-500 dark:text-neutral-400">
            Threshold to pass: {score.pass_threshold} &middot;{" "}
            {score.passed ? (
              <span className="text-green-600 dark:text-green-400">Passing</span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400">Not yet passing</span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {Object.entries(score.categories).map(([key, cat]) => {
          const ratio = cat.max_score > 0 ? cat.score / cat.max_score : 0;
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  {CATEGORY_LABELS[key] ?? key}
                </span>
                <span className="text-neutral-500 dark:text-neutral-400">
                  {cat.score.toFixed(1)} / {cat.max_score}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                <div
                  className={`h-full rounded-full ${
                    ratio >= 0.9 ? "bg-green-500" : ratio >= 0.7 ? "bg-amber-500" : "bg-red-500"
                  }`}
                  style={{ width: `${Math.min(100, ratio * 100)}%` }}
                />
              </div>
              {cat.notes && (
                <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{cat.notes}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
