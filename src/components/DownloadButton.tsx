interface DownloadButtonProps {
  onDownload: (version?: number) => Promise<void>;
  version?: number;
  label?: string;
}

export function DownloadButton({ onDownload, version, label }: DownloadButtonProps) {
  return (
    <button
      onClick={() => onDownload(version)}
      className="rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
    >
      {label ?? (version !== undefined ? `Download v${version}` : "Download current version")}
    </button>
  );
}
