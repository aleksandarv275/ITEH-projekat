import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../api/api";

export default function AttemptsList({ levelId, token, refreshSignal = 0 }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchAttempts = useCallback(async () => {
    if (!token || !levelId) {
      setAttempts([]);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiFetch(`/api/attempts?levelId=${levelId}`, {
        token,
      });
      const list = Array.isArray(data)
        ? data
        : data.attempts ?? data.items ?? [];
      setAttempts(list);
    } catch (err) {
      setError(err.message || "Nije moguce ucitati pokusaje.");
    } finally {
      setLoading(false);
    }
  }, [levelId, token]);

  useEffect(() => {
    fetchAttempts();
  }, [fetchAttempts, refreshSignal]);

  if (!levelId) {
    return null;
  }

  return (
    <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-100">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Istorija pokusaja</h3>
        <button
          type="button"
          onClick={fetchAttempts}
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

      {!loading && attempts.length === 0 && !error && (
        <p className="text-xs text-slate-400">Jos nema pokusaja za ovaj nivo.</p>
      )}

      <ul className="space-y-2">
        {attempts.map((attempt, idx) => {
          const passed = Boolean(
            attempt.passed ?? attempt.isCorrect ?? attempt.solved
          );
          const cmd =
            attempt.command ??
            attempt.input ??
            attempt.gitCommand ??
            attempt.git_command ??
            attempt.rawCommand ??
            attempt.raw_command ??
            attempt.cmd ??
            "";
          const rawDate = attempt.createdAt ?? attempt.created_at;
           const created = rawDate
             ? new Date(rawDate).toLocaleTimeString()
                 : "";

          return (
            <li
              key={attempt.id ?? idx}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
            >
              <code className="overflow-x-auto font-mono text-slate-200">
                {cmd}
              </code>
              <div className="flex shrink-0 items-center gap-2">
                {created && <span className="text-slate-500">{created}</span>}
                <span
                  className={`rounded-full px-2 py-0.5 font-medium ${
                    passed
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-rose-500/15 text-rose-300"
                  }`}
                >
                  {passed ? "Tacno" : "Netacno"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}