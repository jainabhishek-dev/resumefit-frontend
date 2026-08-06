export type BlockType = "heading" | "paragraph" | "bullet";

export interface BlockStyle {
  bold: boolean;
  italic: boolean;
  font_size_pt: number | null;
  indent_level: number;
}

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  style: BlockStyle;
}

export interface FormatFlag {
  code: string;
  severity: "high" | "medium" | "low";
  message: string;
}

export type QuestionStatus = "pending" | "answered";

export interface ClarifyingQuestion {
  id: string;
  category: string;
  question: string;
  related_block_id: string | null;
  status: QuestionStatus;
  answer: string | null;
  created_at: number;
}

export type EditStatus = "pending" | "accepted" | "rejected" | "applied";

export interface ProposedEdit {
  id: string;
  target_block_id: string;
  original_text: string;
  proposed_text: string;
  rationale: string;
  requires_user_fact: boolean;
  linked_question_id: string | null;
  status: EditStatus;
  created_at: number;
}

export interface CategoryScore {
  score: number;
  max_score: number;
  notes: string;
}

export interface ScoreResult {
  id: string;
  version: number;
  overall: number;
  pass_threshold: number;
  passed: boolean;
  categories: Record<string, CategoryScore>;
  format_flags: FormatFlag[];
  created_at: number;
}

export interface UploadResponse {
  jd_text: string;
  resume_blocks: Block[];
  format_flags: FormatFlag[];
}

export interface ScoreResponse {
  score: ScoreResult;
  questions: ClarifyingQuestion[];
  edits: ProposedEdit[];
}

export interface AnswerResponse {
  question: ClarifyingQuestion;
  unlocked_edits: ProposedEdit[];
  follow_up_questions: ClarifyingQuestion[];
}

export interface EditsDecideResponse {
  edits: ProposedEdit[];
}

export interface RegenerateResponse {
  version: number;
  blocks: Block[];
}

export interface HistoryVersionEntry {
  version: number;
  created_at: number;
  note: string;
  score: ScoreResult | null;
}

export interface HistoryResponse {
  versions: HistoryVersionEntry[];
  scores: ScoreResult[];
}

export interface ApiErrorBody {
  detail: string;
}

export interface SessionSnapshot {
  session_id: string;
  jd_text: string | null;
  resume_blocks: Block[];
  format_flags: FormatFlag[];
  current_version: number;
  score: ScoreResult | null;
  questions: ClarifyingQuestion[];
  edits: ProposedEdit[];
}
