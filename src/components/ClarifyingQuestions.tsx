import { useState } from "react";
import type { ClarifyingQuestion } from "../api/types";

interface ClarifyingQuestionsProps {
  questions: ClarifyingQuestion[];
  onAnswer: (questionId: string, answerText: string) => Promise<void>;
  busy: boolean;
}

function QuestionRow({
  question,
  onAnswer,
  busy,
}: {
  question: ClarifyingQuestion;
  onAnswer: (questionId: string, answerText: string) => Promise<void>;
  busy: boolean;
}) {
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!answer.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onAnswer(question.id, answer.trim());
    } finally {
      setSubmitting(false);
    }
  };

  if (question.status === "answered") {
    return (
      <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-900">
        <p className="mb-1 font-medium text-neutral-700 dark:text-neutral-300">{question.question}</p>
        <p className="text-neutral-500 dark:text-neutral-400">Answered: {question.answer}</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-neutral-200 p-3 text-sm dark:border-neutral-800">
      <p className="mb-2 font-medium text-neutral-800 dark:text-neutral-200">{question.question}</p>
      <div className="flex gap-2">
        <input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          disabled={busy || submitting}
          placeholder="Your answer..."
          className="flex-1 rounded-md border border-neutral-300 px-2 py-1.5 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
        />
        <button
          onClick={handleSubmit}
          disabled={busy || submitting || !answer.trim()}
          className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900"
        >
          {submitting ? "..." : "Submit"}
        </button>
      </div>
    </div>
  );
}

export function ClarifyingQuestions({ questions, onAnswer, busy }: ClarifyingQuestionsProps) {
  if (questions.length === 0) return null;

  const pending = questions.filter((q) => q.status === "pending");
  const answered = questions.filter((q) => q.status === "answered");

  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
        Clarifying questions {pending.length > 0 && `(${pending.length} pending)`}
      </h2>
      {[...pending, ...answered].map((q) => (
        <QuestionRow key={q.id} question={q} onAnswer={onAnswer} busy={busy} />
      ))}
    </div>
  );
}
