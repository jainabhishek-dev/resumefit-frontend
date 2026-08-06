import type {
  Block,
  ClarifyingQuestion,
  FormatFlag,
  HistoryVersionEntry,
  ProposedEdit,
  ScoreResult,
} from "../api/types";

export type Phase =
  | "loading"
  | "login"
  | "ready"
  | "uploading"
  | "uploaded"
  | "scoring"
  | "scored"
  | "answering"
  | "deciding"
  | "regenerating"
  | "done";

export interface SessionData {
  phase: Phase;
  sessionId: string | null;
  jdText: string;
  resumeBlocks: Block[];
  formatFlags: FormatFlag[];
  currentVersion: number;
  score: ScoreResult | null;
  questions: ClarifyingQuestion[];
  edits: ProposedEdit[];
  history: HistoryVersionEntry[];
  error: string | null;
}

export const initialState: SessionData = {
  phase: "loading",
  sessionId: null,
  jdText: "",
  resumeBlocks: [],
  formatFlags: [],
  currentVersion: 0,
  score: null,
  questions: [],
  edits: [],
  history: [],
  error: null,
};
