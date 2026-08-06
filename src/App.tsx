import { useEffect } from "react";
import { Login } from "./components/Login";
import { UploadForm } from "./components/UploadForm";
import { ScoreCard } from "./components/ScoreCard";
import { FormatIssuesList } from "./components/FormatIssuesList";
import { ClarifyingQuestions } from "./components/ClarifyingQuestions";
import { EditProposalList } from "./components/EditProposalList";
import { VersionHistory } from "./components/VersionHistory";
import { DownloadButton } from "./components/DownloadButton";
import { useSession } from "./state/useSession";

const BUSY_PHASES = new Set(["uploading", "scoring", "answering", "deciding", "regenerating"]);

function App() {
  const {
    state,
    login,
    upload,
    runScore,
    submitAnswer,
    submitDecisions,
    runRegenerate,
    loadHistory,
    downloadVersion,
    startOver,
    clearError,
  } = useSession();

  const busy = BUSY_PHASES.has(state.phase);

  useEffect(() => {
    if (state.sessionId && (state.phase === "uploaded" || state.phase === "done")) {
      loadHistory(state.sessionId);
    }
  }, [state.sessionId, state.phase, state.currentVersion, loadHistory]);

  if (state.phase === "login") {
    return <Login onLogin={login} error={state.error} />;
  }

  if (!state.sessionId) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-neutral-500">
        Setting up your session...
      </div>
    );
  }

  const hasEdits = state.edits.length > 0;
  const acceptedCount = state.edits.filter((e) => e.status === "accepted").length;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <header className="border-b border-neutral-200 bg-white px-6 py-3 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">ResumeFit</span>
          <button
            onClick={startOver}
            className="text-xs text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200"
          >
            Start over
          </button>
        </div>
      </header>

      {state.error && (
        <div className="mx-auto mt-4 max-w-2xl px-4">
          <div className="flex items-start justify-between rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            <span>{state.error}</span>
            <button onClick={clearError} className="ml-3 shrink-0 text-xs underline">
              dismiss
            </button>
          </div>
        </div>
      )}

      {(state.phase === "ready" || state.phase === "uploading") && (
        <UploadForm
          onSubmit={(resumeFile, jd) => upload(state.sessionId!, resumeFile, jd)}
          submitting={state.phase === "uploading"}
          error={null}
        />
      )}

      {state.phase !== "ready" && state.phase !== "uploading" && state.resumeBlocks.length > 0 && (
        <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                Version {state.currentVersion}
              </h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {state.resumeBlocks.length} blocks
              </p>
            </div>
            <DownloadButton
              onDownload={(v, format) => downloadVersion(state.sessionId!, v, format)}
              version={state.currentVersion}
            />
          </div>

          <FormatIssuesList flags={state.formatFlags} />

          {!state.score && (
            <button
              onClick={() => runScore(state.sessionId!)}
              disabled={busy}
              className="w-full rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
            >
              {state.phase === "scoring" ? "Scoring..." : "Score my resume"}
            </button>
          )}

          {state.score && <ScoreCard score={state.score} />}

          {state.phase === "done" && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
              Your resume passes the {state.score?.pass_threshold}-point threshold. Download it below,
              or keep refining.
            </div>
          )}

          {state.questions.length > 0 && (
            <ClarifyingQuestions
              questions={state.questions}
              onAnswer={(qId, text) => submitAnswer(state.sessionId!, qId, text)}
              busy={busy}
            />
          )}

          {hasEdits && (
            <>
              <EditProposalList
                edits={state.edits}
                onDecide={(editId, decision) =>
                  submitDecisions(state.sessionId!, [{ edit_id: editId, decision }])
                }
                busy={busy}
              />
              <button
                onClick={() => runRegenerate(state.sessionId!)}
                disabled={busy || acceptedCount === 0}
                className="w-full rounded-lg bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
              >
                {state.phase === "regenerating"
                  ? "Regenerating..."
                  : `Apply ${acceptedCount} accepted edit${acceptedCount === 1 ? "" : "s"} & regenerate`}
              </button>
            </>
          )}

          {state.score && state.phase !== "scoring" && (
            <button
              onClick={() => runScore(state.sessionId!)}
              disabled={busy}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-700 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300"
            >
              Rescore current version
            </button>
          )}

          <VersionHistory
            versions={state.history}
            onDownload={(v, format) => downloadVersion(state.sessionId!, v, format)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
