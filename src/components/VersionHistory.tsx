import type { DownloadFormat } from "../api/session";
import type { HistoryVersionEntry } from "../api/types";
import { DownloadButton } from "./DownloadButton";

interface VersionHistoryProps {
  versions: HistoryVersionEntry[];
  onDownload: (version: number | undefined, format: DownloadFormat) => Promise<void>;
}

export function VersionHistory({ versions, onDownload }: VersionHistoryProps) {
  if (versions.length === 0) return null;

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">Version history</h2>
      <div className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
        {[...versions].reverse().map((v) => (
          <div key={v.version} className="flex items-center justify-between px-3 py-2 text-sm">
            <div>
              <span className="font-medium text-neutral-800 dark:text-neutral-200">v{v.version}</span>
              {v.note && <span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">{v.note}</span>}
              {v.score && (
                <span className="ml-2 text-xs text-neutral-500 dark:text-neutral-400">
                  score: {Math.round(v.score.overall)}
                </span>
              )}
            </div>
            <DownloadButton onDownload={onDownload} version={v.version} label="" />
          </div>
        ))}
      </div>
    </div>
  );
}
