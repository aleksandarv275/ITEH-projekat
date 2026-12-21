import { useState } from "react";
import { apiFetch } from "../api/api";

export default function AuthPanel({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { email, password, username: username || undefined };

      const data = await apiFetch(endpoint, {
        method: "POST",
        body: payload,
      });

      onAuthSuccess?.(data);
    } catch (err) {
      setError(err.message || "Prijava nije uspela.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100">
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${
            mode === "login"
              ? "bg-indigo-600 text-white"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          Prijava
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`flex-1 rounded-lg py-2 text-sm font-medium ${
            mode === "register"
              ? "bg-indigo-600 text-white"
              : "bg-slate-800 text-slate-300"
          }`}
        >
          Registracija
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />

        {mode === "register" && (
          <input
            type="text"
            placeholder="Korisničko ime (opciono)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
          />
        )}

        <input
          type="password"
          required
          placeholder="Lozinka"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
        />

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading
            ? "Sačekaj..."
            : mode === "login"
            ? "Uloguj se"
            : "Napravi nalog"}
        </button>
      </form>
    </div>
  );
}