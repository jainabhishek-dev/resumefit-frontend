import type { ProposedEdit } from "../api/types";

interface EditProposalListProps {
  edits: ProposedEdit[];
  onDecide: (editId: string, decision: "accept" | "reject") => Promise<void>;
  busy: boolean;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300",
  accepted: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  rejected: "bg-neutral-100 text-neutral-400 line-through dark:bg-neutral-900 dark:text-neutral-600",
  applied: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
};

function EditRow({ edit, onDecide, busy }: { edit: ProposedEdit; onDecide: EditProposalListProps["onDecide"]; busy: boolean }) {
  const locked = edit.requires_user_fact;
  const decidable = !locked && edit.status === "pending";

  return (
    <div className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="mb-2 flex items-center justify-between">
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${STATUS_BADGE[edit.status]}`}>
          {locked && edit.status === "pending" ? "awaiting answer" : edit.status}
        </span>
      </div>
      <p className="mb-1 text-sm text-neutral-400 line-through dark:text-neutral-600">{edit.original_text}</p>
      <p className="mb-2 text-sm font-medium text-neutral-900 dark:text-neutral-100">{edit.proposed_text}</p>
      <p className="mb-3 text-xs text-neutral-500 dark:text-neutral-400">{edit.rationale}</p>

      {decidable && (
        <div className="flex gap-2">
          <button
            onClick={() => onDecide(edit.id, "accept")}
            disabled={busy}
            className="rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
          >
            Accept
          </button>
          <button
            onClick={() => onDecide(edit.id, "reject")}
            disabled={busy}
            className="rounded-md border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300"
          >
            Reject
          </button>
        </div>
      )}
      {locked && edit.status === "pending" && (
        <p className="text-xs italic text-neutral-400 dark:text-neutral-500">
          Answer the related question above to unlock this edit.
        </p>
      )}
    </div>
  );
}

export function EditProposalList({ edits, onDecide, busy }: EditProposalListProps) {
  if (edits.length === 0) return null;

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Proposed edits ({edits.length})
      </h2>
      {edits.map((edit) => (
        <EditRow key={edit.id} edit={edit} onDecide={onDecide} busy={busy} />
      ))}
    </div>
  );
}
