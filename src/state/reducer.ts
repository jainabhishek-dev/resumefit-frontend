import type {
  AnswerResponse,
  EditsDecideResponse,
  HistoryResponse,
  RegenerateResponse,
  ScoreResponse,
  SessionSnapshot,
  UploadResponse,
} from "../api/types";
import { initialState, type Phase, type SessionData } from "./types";

export type Action =
  | { type: "SHOW_LOGIN" }
  | { type: "SESSION_CREATED"; sessionId: string }
  | { type: "RESTORE_SESSION"; data: SessionSnapshot }
  | { type: "SET_PHASE"; phase: Phase }
  | { type: "SET_ERROR"; message: string }
  | { type: "CLEAR_ERROR" }
  | { type: "UPLOAD_SUCCESS"; data: UploadResponse }
  | { type: "SCORE_SUCCESS"; data: ScoreResponse }
  | { type: "ANSWER_SUCCESS"; data: AnswerResponse }
  | { type: "DECIDE_SUCCESS"; data: EditsDecideResponse }
  | { type: "REGENERATE_SUCCESS"; data: RegenerateResponse }
  | { type: "HISTORY_SUCCESS"; data: HistoryResponse }
  | { type: "START_OVER" };

export function sessionReducer(state: SessionData, action: Action): SessionData {
  switch (action.type) {
    case "SHOW_LOGIN":
      return { ...state, phase: "login" };

    case "SESSION_CREATED":
      return { ...state, sessionId: action.sessionId, phase: "ready", error: null };

    case "RESTORE_SESSION": {
      const { data } = action;
      let phase: Phase = "ready";
      if (data.resume_blocks.length > 0) {
        phase = data.score ? (data.score.passed ? "done" : "scored") : "uploaded";
      }
      return {
        ...state,
        sessionId: data.session_id,
        phase,
        jdText: data.jd_text ?? "",
        resumeBlocks: data.resume_blocks,
        formatFlags: data.format_flags,
        currentVersion: data.current_version,
        score: data.score,
        questions: data.questions,
        edits: data.edits,
        error: null,
      };
    }

    case "SET_PHASE":
      return { ...state, phase: action.phase };

    case "SET_ERROR":
      return { ...state, error: action.message };

    case "CLEAR_ERROR":
      return { ...state, error: null };

    case "UPLOAD_SUCCESS":
      return {
        ...state,
        phase: "uploaded",
        jdText: action.data.jd_text,
        resumeBlocks: action.data.resume_blocks,
        formatFlags: action.data.format_flags,
        currentVersion: 0,
        error: null,
      };

    case "SCORE_SUCCESS":
      // The backend only returns questions/edits newly created by *this*
      // score call — append rather than replace, so a rescore before
      // resolving everything from a prior score doesn't silently hide
      // still-pending items.
      return {
        ...state,
        phase: action.data.score.passed ? "done" : "scored",
        score: action.data.score,
        questions: [...state.questions, ...action.data.questions],
        edits: [...state.edits, ...action.data.edits],
        error: null,
      };

    case "ANSWER_SUCCESS": {
      const questions = state.questions
        .map((q) => (q.id === action.data.question.id ? action.data.question : q))
        .concat(action.data.follow_up_questions);
      const unlockedIds = new Set(action.data.unlocked_edits.map((e) => e.id));
      const edits = state.edits.map((e) =>
        unlockedIds.has(e.id) ? action.data.unlocked_edits.find((u) => u.id === e.id)! : e
      );
      return { ...state, phase: "scored", questions, edits, error: null };
    }

    case "DECIDE_SUCCESS": {
      const updatedById = new Map(action.data.edits.map((e) => [e.id, e]));
      const edits = state.edits.map((e) => updatedById.get(e.id) ?? e);
      return { ...state, phase: "scored", edits, error: null };
    }

    case "REGENERATE_SUCCESS":
      return {
        ...state,
        phase: "uploaded",
        resumeBlocks: action.data.blocks,
        currentVersion: action.data.version,
        score: null,
        questions: [],
        edits: [],
        error: null,
      };

    case "HISTORY_SUCCESS":
      return { ...state, history: action.data.versions };

    case "START_OVER":
      return { ...initialState, phase: "ready", sessionId: state.sessionId };

    default:
      return state;
  }
}
