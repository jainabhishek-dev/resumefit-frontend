import type { FormatFlag } from "../api/types";

const SEVERITY_STYLES: Record<string, string> = {
  high: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  medium:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  low: "border-neutral-200 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
};

export function FormatIssuesList({ flags }: { flags: FormatFlag[] }) {
  if (flags.length === 0) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
        No structural ATS format risks detected.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Format risks
      </h2>
      {flags.map((flag, i) => (
        <div
          key={`${flag.code}-${i}`}
          className={`rounded-lg border px-3 py-2 text-sm ${SEVERITY_STYLES[flag.severity] ?? SEVERITY_STYLES.low}`}
        >
          <span className="mr-2 font-medium uppercase tracking-wide text-[10px]">
            {flag.severity}
          </span>
          {flag.message}
        </div>
      ))}
    </div>
  );
}
