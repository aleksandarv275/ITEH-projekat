import { apiFetch } from "./client";

export const gameApi = {
  getLevels: (difficulty) =>
    apiFetch(
      difficulty
        ? `/api/levels?difficulty=${encodeURIComponent(difficulty)}`
        : "/api/levels"
    ),
  getLevel: (slugOrId) =>
    apiFetch(`/api/levels/${encodeURIComponent(slugOrId)}`),
  getProgress: () => apiFetch("/api/progress"),
  saveProgress: (levelId, payload) =>
    apiFetch(`/api/progress/${levelId}`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getAttempts: (levelId) =>
    apiFetch(levelId ? `/api/attempts?levelId=${levelId}` : "/api/attempts"),
  createAttempt: (payload) =>
    apiFetch("/api/attempts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};