import { useState } from "react";
import type { DownloadFormat } from "../api/session";

interface DownloadButtonProps {
  onDownload: (version: number | undefined, format: DownloadFormat) => Promise<void>;
  version?: number;
  label?: string;
}

export function DownloadButton({ onDownload, version, label }: DownloadButtonProps) {
  const [pending, setPending] = useState<DownloadFormat | null>(null);

  const handleClick = async (format: DownloadFormat) => {
    if (pending) return;
    setPending(format);
    try {
      await onDownload(version, format);
    } finally {
      setPending(null);
    }
  };

  const baseLabel = label ?? (version !== undefined ? `Download v${version}` : "Download");

  return (
    <div className="flex items-center gap-1">
      {baseLabel && <span className="text-xs text-neutral-500 dark:text-neutral-400">{baseLabel}:</span>}
      {(["docx", "pdf"] as const).map((format) => (
        <button
          key={format}
          onClick={() => handleClick(format)}
          disabled={pending !== null}
          className="rounded-md border border-neutral-300 px-2.5 py-1 text-xs font-medium uppercase text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          {pending === format ? "..." : format}
        </button>
      ))}
    </div>
  );
}
