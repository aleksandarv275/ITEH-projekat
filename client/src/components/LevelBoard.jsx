import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../api/api";

function normalizeProgress(data) {
  const list = Array.isArray(data)
    ? data
    : data?.progress ?? data?.items ?? [];

  const map = new Map();
  for (const item of list) {
    const levelId = item.levelId ?? item.level_id ?? item.level?.id;
    if (levelId !== undefined && levelId !== null) {
      map.set(String(levelId), item);
    }
  }
  return map;
}

function formatStatus(status) {
  if (status === "solved" || status === "completed") return "Reseno";
  if (status === "in_progress") return "U toku";
  return "Nije zapoceto";
}

export default function LevelBoard({
  levels = [],
  token,
  activeLevelId,
  onSelectLevel,
  refreshSignal = 0,
}) {
  const [progressMap, setProgressMap] = useState(() => new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadProgress = useCallback(async () => {
    if (!token) {
      setProgressMap(new Map());
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/progress", { token });
      setProgressMap(normalizeProgress(data));
    } catch (err) {
      setError(err.message || "Nije moguce ucitati progres.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress, refreshSignal]);

  return (
    <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-100">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">Nivoi i progres</h2>
        <button
          type="button"
          onClick={loadProgress}
          disabled={loading}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Osvezavam..." : "Osvezi"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}

      {levels.length === 0 ? (
        <p className="text-xs text-slate-400">Nema dostupnih nivoa.</p>
      ) : (
        <ul className="space-y-2">
          {levels.map((level) => {
            const p = progressMap.get(String(level.id));
            const status = p?.status ?? "not_started";
            const attemptsCount = p?.attemptsCount ?? p?.attempts_count ?? 0;
            const isActive = String(level.id) === String(activeLevelId);

            return (
              <li key={level.id}>
                <button
                  type="button"
                  onClick={() => onSelectLevel?.(level)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition ${
                    isActive
                      ? "border-indigo-500 bg-indigo-950/40"
                      : "border-slate-800 bg-slate-950 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <p className="text-xs text-slate-400">
                      Nivo {level.order ?? level.id}
                    </p>
                    <p className="text-sm font-medium text-white">
                      {level.title}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 text-xs">
                    <span className="text-slate-400">
                      Pokusaji: {attemptsCount}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-medium ${
                        status === "solved" || status === "completed"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : status === "in_progress"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {formatStatus(status)}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}