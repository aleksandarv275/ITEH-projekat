import { useState } from "react";
import { apiFetch } from "../api/api";

export default function LevelWorkspace({ level, token, onProgressUpdated }) {
  const [command, setCommand] = useState("");
  const [output, setOutput] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSolved, setIsSolved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!level) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-400">
        Izaberi nivo sa liste da otvoris terminal.
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = command.trim();
    if (!trimmed || !token) return;

    setLoading(true);
    setError("");
    setStatusMessage("");

    try {
      const checkRes = await apiFetch(`/api/levels/${level.id}/check`, {
        token,
        method: "POST",
        body: { command: trimmed },
      });

      const passed = Boolean(checkRes.passed ?? checkRes.solved ?? checkRes.ok);
      setIsSolved(passed);
      setOutput(
        checkRes.output ||
          checkRes.message ||
          (passed ? "Komanda je prihvacena, nivo je resen." : "Komanda nije resila nivo.")
      );

      await apiFetch(`/api/progress/${level.id}`, {
        token,
        method: "POST",
        body: {
          status: passed ? "solved" : "in_progress",
          incrementAttempts: true,
        },
      });

      setStatusMessage(passed ? "Nivo oznacen kao resen." : "Pokusaj je sacuvan.");
      setCommand("");
      onProgressUpdated?.();
    } catch (err) {
      setError(err.message || "Greska pri slanju komande.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <p className="text-xs text-slate-400">Nivo {level.order ?? level.id}</p>
          <h2 className="text-lg font-semibold text-white">{level.title}</h2>
        </div>
        {isSolved && (
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
            Reseno
          </span>
        )}
      </div>

      {level.prompt && (
        <div className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm text-slate-200">
          {level.prompt}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Unesi git komandu (npr. git rebase main)"
          disabled={loading}
          className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !command.trim()}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Provera..." : "Posalji"}
        </button>
      </form>

      {output && (
        <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
          {output}
        </pre>
      )}

      {statusMessage && (
        <p className="text-xs text-emerald-300">{statusMessage}</p>
      )}

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}
    </section>
  );
}