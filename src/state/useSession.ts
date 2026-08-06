import { useCallback, useEffect, useReducer } from "react";
import axios from "axios";
import * as api from "../api/session";
import { extractErrorMessage } from "../api/client";
import { sessionReducer } from "./reducer";
import { initialState } from "./types";

const STORAGE_KEY = "resumefit_session_id";

function storeSessionId(sessionId: string) {
  localStorage.setItem(STORAGE_KEY, sessionId);
}

function clearStoredSessionId() {
  localStorage.removeItem(STORAGE_KEY);
}

export function useSession() {
  const [state, dispatch] = useReducer(sessionReducer, initialState);

  useEffect(() => {
    const bootstrap = async () => {
      const storedId = localStorage.getItem(STORAGE_KEY);
      if (storedId) {
        try {
          const snapshot = await api.getSession(storedId);
          dispatch({ type: "RESTORE_SESSION", data: snapshot });
          return;
        } catch (err) {
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            clearStoredSessionId();
            dispatch({ type: "SHOW_LOGIN" });
            return;
          }
          // Session expired/not found server-side: fall through and try a fresh one.
          clearStoredSessionId();
        }
      }

      try {
        const sessionId = await api.createSession();
        storeSessionId(sessionId);
        dispatch({ type: "SESSION_CREATED", sessionId });
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          dispatch({ type: "SHOW_LOGIN" });
        } else {
          dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
          dispatch({ type: "SHOW_LOGIN" });
        }
      }
    };
    bootstrap();
  }, []);

  const login = useCallback(async (password: string) => {
    dispatch({ type: "CLEAR_ERROR" });
    try {
      await api.login(password);
      const sessionId = await api.createSession();
      storeSessionId(sessionId);
      dispatch({ type: "SESSION_CREATED", sessionId });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
      throw err;
    }
  }, []);

  const upload = useCallback(
    async (sessionId: string, resumeFile: File, jd: { text?: string; file?: File }) => {
      dispatch({ type: "SET_PHASE", phase: "uploading" });
      try {
        const data = await api.uploadDocuments(sessionId, resumeFile, jd);
        dispatch({ type: "UPLOAD_SUCCESS", data });
      } catch (err) {
        dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
        dispatch({ type: "SET_PHASE", phase: "ready" });
      }
    },
    []
  );

  const runScore = useCallback(async (sessionId: string) => {
    dispatch({ type: "SET_PHASE", phase: "scoring" });
    try {
      const data = await api.scoreResume(sessionId);
      dispatch({ type: "SCORE_SUCCESS", data });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
      dispatch({ type: "SET_PHASE", phase: "uploaded" });
    }
  }, []);

  const submitAnswer = useCallback(async (sessionId: string, questionId: string, answerText: string) => {
    dispatch({ type: "SET_PHASE", phase: "answering" });
    try {
      const data = await api.answerQuestion(sessionId, questionId, answerText);
      dispatch({ type: "ANSWER_SUCCESS", data });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
      dispatch({ type: "SET_PHASE", phase: "scored" });
    }
  }, []);

  const submitDecisions = useCallback(
    async (sessionId: string, decisions: { edit_id: string; decision: "accept" | "reject" }[]) => {
      dispatch({ type: "SET_PHASE", phase: "deciding" });
      try {
        const data = await api.decideEdits(sessionId, decisions);
        dispatch({ type: "DECIDE_SUCCESS", data });
      } catch (err) {
        dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
        dispatch({ type: "SET_PHASE", phase: "scored" });
      }
    },
    []
  );

  const runRegenerate = useCallback(async (sessionId: string) => {
    dispatch({ type: "SET_PHASE", phase: "regenerating" });
    try {
      const data = await api.regenerate(sessionId);
      dispatch({ type: "REGENERATE_SUCCESS", data });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
      dispatch({ type: "SET_PHASE", phase: "scored" });
    }
  }, []);

  const loadHistory = useCallback(async (sessionId: string) => {
    try {
      const data = await api.fetchHistory(sessionId);
      dispatch({ type: "HISTORY_SUCCESS", data });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
    }
  }, []);

  const downloadVersion = useCallback(
    async (sessionId: string, version: number | undefined, format: api.DownloadFormat) => {
      try {
        const blob = await api.downloadVersion(sessionId, version, format);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `resume_v${version ?? "latest"}.${format}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch (err) {
        dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
      }
    },
    []
  );

  const startOver = useCallback(async () => {
    dispatch({ type: "START_OVER" });
    try {
      const sessionId = await api.createSession();
      storeSessionId(sessionId);
      dispatch({ type: "SESSION_CREATED", sessionId });
    } catch (err) {
      dispatch({ type: "SET_ERROR", message: extractErrorMessage(err) });
    }
  }, []);

  const clearError = useCallback(() => dispatch({ type: "CLEAR_ERROR" }), []);

  return {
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
  };
}
