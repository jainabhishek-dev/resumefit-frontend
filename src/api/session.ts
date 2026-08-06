import { apiClient } from "./client";
import type {
  AnswerResponse,
  EditsDecideResponse,
  HistoryResponse,
  RegenerateResponse,
  ScoreResponse,
  SessionSnapshot,
  UploadResponse,
} from "./types";

export async function login(password: string): Promise<void> {
  await apiClient.post("/api/auth/login", { password });
}

export async function logout(): Promise<void> {
  await apiClient.post("/api/auth/logout");
}

export async function createSession(): Promise<string> {
  const res = await apiClient.post<{ session_id: string }>("/api/session");
  return res.data.session_id;
}

export async function getSession(sessionId: string): Promise<SessionSnapshot> {
  const res = await apiClient.get<SessionSnapshot>(`/api/session/${sessionId}`);
  return res.data;
}

export async function uploadDocuments(
  sessionId: string,
  resumeFile: File,
  jd: { text?: string; file?: File }
): Promise<UploadResponse> {
  const form = new FormData();
  form.append("resume_file", resumeFile);
  if (jd.file) {
    form.append("jd_file", jd.file);
  } else if (jd.text) {
    form.append("jd_text", jd.text);
  }
  const res = await apiClient.post<UploadResponse>(`/api/session/${sessionId}/upload`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function scoreResume(sessionId: string): Promise<ScoreResponse> {
  const res = await apiClient.post<ScoreResponse>(`/api/session/${sessionId}/score`);
  return res.data;
}

export async function answerQuestion(
  sessionId: string,
  questionId: string,
  answerText: string
): Promise<AnswerResponse> {
  const res = await apiClient.post<AnswerResponse>(`/api/session/${sessionId}/answer`, {
    question_id: questionId,
    answer_text: answerText,
  });
  return res.data;
}

export async function decideEdits(
  sessionId: string,
  decisions: { edit_id: string; decision: "accept" | "reject" }[]
): Promise<EditsDecideResponse> {
  const res = await apiClient.post<EditsDecideResponse>(`/api/session/${sessionId}/edits/decide`, {
    decisions,
  });
  return res.data;
}

export async function regenerate(sessionId: string): Promise<RegenerateResponse> {
  const res = await apiClient.post<RegenerateResponse>(`/api/session/${sessionId}/regenerate`);
  return res.data;
}

export async function fetchHistory(sessionId: string): Promise<HistoryResponse> {
  const res = await apiClient.get<HistoryResponse>(`/api/session/${sessionId}/history`);
  return res.data;
}

export type DownloadFormat = "docx" | "pdf";

export async function downloadVersion(
  sessionId: string,
  version: number | undefined,
  format: DownloadFormat
): Promise<Blob> {
  const params: Record<string, string | number> = { format };
  if (version !== undefined) params.version = version;
  const res = await apiClient.get(`/api/session/${sessionId}/download`, {
    params,
    responseType: "blob",
  });
  return res.data;
}
