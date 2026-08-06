import { useRef, useState, type DragEvent } from "react";

interface UploadFormProps {
  onSubmit: (resumeFile: File, jd: { text?: string; file?: File }) => Promise<void>;
  submitting: boolean;
  error: string | null;
}

type JdMode = "paste" | "file";

function DropZone({
  file,
  accept,
  label,
  onFile,
}: {
  file: File | null;
  accept: string;
  label: string;
  onFile: (file: File) => void;
}) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onFile(dropped);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center text-sm transition ${
        dragActive
          ? "border-neutral-500 bg-neutral-100 dark:bg-neutral-800"
          : "border-neutral-300 dark:border-neutral-700"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />
      {file ? (
        <span className="font-medium text-neutral-900 dark:text-neutral-100">{file.name}</span>
      ) : (
        <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      )}
    </div>
  );
}

export function UploadForm({ onSubmit, submitting, error }: UploadFormProps) {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jdMode, setJdMode] = useState<JdMode>("paste");
  const [jdText, setJdText] = useState("");
  const [jdFile, setJdFile] = useState<File | null>(null);

  const canSubmit =
    !!resumeFile && (jdMode === "paste" ? jdText.trim().length > 0 : !!jdFile) && !submitting;

  const handleSubmit = async () => {
    if (!resumeFile || !canSubmit) return;
    await onSubmit(resumeFile, jdMode === "paste" ? { text: jdText } : { file: jdFile! });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-1 text-xl font-semibold text-neutral-900 dark:text-neutral-100">
        Upload your resume &amp; job description
      </h1>
      <p className="mb-6 text-sm text-neutral-500 dark:text-neutral-400">
        We'll score your resume against the JD and walk through improvements together.
      </p>

      <div className="mb-6">
        <label className="mb-2 block text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Resume (.docx or .pdf)
        </label>
        <DropZone
          file={resumeFile}
          accept=".docx,.pdf"
          label="Drop your resume here, or click to browse"
          onFile={setResumeFile}
        />
      </div>

      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Job description
          </label>
          <div className="flex gap-1 rounded-lg border border-neutral-300 p-0.5 text-xs dark:border-neutral-700">
            <button
              type="button"
              onClick={() => setJdMode("paste")}
              className={`rounded-md px-2 py-1 ${
                jdMode === "paste" ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" : ""
              }`}
            >
              Paste
            </button>
            <button
              type="button"
              onClick={() => setJdMode("file")}
              className={`rounded-md px-2 py-1 ${
                jdMode === "file" ? "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900" : ""
              }`}
            >
              File
            </button>
          </div>
        </div>
        {jdMode === "paste" ? (
          <textarea
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            rows={8}
            placeholder="Paste the job description here..."
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
          />
        ) : (
          <DropZone
            file={jdFile}
            accept=".docx,.pdf"
            label="Drop the JD file here, or click to browse"
            onFile={setJdFile}
          />
        )}
      </div>

      {error && <p className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white transition disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {submitting ? "Uploading..." : "Upload & continue"}
      </button>
    </div>
  );
}
