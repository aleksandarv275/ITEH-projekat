import { useEffect, useRef, useState } from "react";

function isSolvedStatus(status) {
  return status === "Reseno" || status === "solved";
}

function isLevelUnlocked(levels, progressByLevel, idx) {
  if (idx === 0) return true;
  const prevLevel = levels[idx - 1];
  return prevLevel ? isSolvedStatus(progressByLevel?.[prevLevel.id]?.status) : true;
}

function LevelBoard({
  levels = [],
  selectedLevelId,
  progressByLevel = {},
  onSelectLevel,
}) {
  const safeLevels = Array.isArray(levels) ? levels : [];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">Nivoi</h2>
        <span className="text-xs text-slate-400">
          {safeLevels.filter((l) => isSolvedStatus(progressByLevel?.[l.id]?.status)).length} /{" "}
          {safeLevels.length} rešeno
        </span>
      </div>

      <div className="space-y-2">
        {safeLevels.map((lvl, idx) => {
          const status = progressByLevel?.[lvl.id]?.status ?? "Nije započeto";
          const solved = isSolvedStatus(status);
          const unlocked = isLevelUnlocked(safeLevels, progressByLevel, idx);
          const isSelected = lvl.id === selectedLevelId;

          return (
            <button
              key={lvl.id ?? idx}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel?.(lvl.id)}
              className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                !unlocked
                  ? "cursor-not-allowed border-slate-800/70 bg-slate-950/40 text-slate-500 opacity-65"
                  : isSelected
                    ? "border-sky-400 bg-sky-950/60 text-white"
                    : "border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-700"
              }`}
            >
              <span className="pr-3">
                Nivo {lvl.order ?? idx + 1}: {lvl.title ?? lvl.name ?? "Bez naziva"}
              </span>
              <span
                className={`shrink-0 rounded px-2 py-0.5 text-xs ${
                  solved
                    ? "bg-emerald-950 text-emerald-300"
                    : unlocked
                      ? "bg-slate-800 text-slate-300"
                      : "bg-slate-900 text-slate-500"
                }`}
              >
                {!unlocked ? "Zaključano" : status}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login"
        ? { email: email.trim(), password }
        : { username: username.trim(), email: email.trim(), password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message ?? data.error ?? "Neuspešna prijava.");
        return;
      }

      const user = data.user ?? data;
      onAuthenticated(user);
    } catch {
      setError("Greška u komunikaciji sa serverom.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight">GitRescue</h1>
          <p className="mt-1 text-sm text-slate-400">
            {mode === "login"
              ? "Prijavi se da sačuvaš progres i istoriju pokušaja."
              : "Kreiraj nalog i kreni kroz nivoe."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-xs text-slate-300">Korisničko ime</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-slate-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">Lozinka</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
          >
            {loading
              ? "Sačekaj..."
              : mode === "login"
                ? "Prijavi se"
                : "Registruj se"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setError("");
            setMode((prev) => (prev === "login" ? "register" : "login"));
          }}
          className="mt-4 w-full text-center text-xs text-slate-400 hover:text-slate-200"
        >
          {mode === "login"
            ? "Nemaš nalog? Registruj se"
            : "Već imaš nalog? Prijavi se"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [levels, setLevels] = useState([]);
  const [progressByLevel, setProgressByLevel] = useState({});
  const [attempts, setAttempts] = useState([]);

  const [selectedLevelId, setSelectedLevelId] = useState(null);
  const [hasManuallySelected, setHasManuallySelected] = useState(false);
  const [autoAdvanceMsg, setAutoAdvanceMsg] = useState("");

  const [command, setCommand] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const advanceTimeoutRef = useRef(null);

  const selectedIndex = levels.findIndex((lvl) => lvl.id === selectedLevelId);
  const selectedLevel =
    selectedIndex >= 0 ? levels[selectedIndex] : levels[0] ?? null;
  const effectiveIndex = selectedIndex >= 0 ? selectedIndex : 0;
  const selectedUnlocked = selectedLevel
    ? isLevelUnlocked(levels, progressByLevel, effectiveIndex)
    : false;

  async function loadCurrentUser() {
    try {
      let res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.status === 404) {
        res = await fetch("/api/me", { credentials: "include" });
      }

      if (res.ok) {
        const data = await res.json().catch(() => null);
        setUser(data?.user ?? data ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  }

  async function refreshLevelsAndProgress() {
    try {
      const [levelsRes, progressRes] = await Promise.all([
        fetch("/api/levels", { credentials: "include" }),
        fetch("/api/progress", { credentials: "include" }),
      ]);

      if (levelsRes.ok) {
        const levelsData = await levelsRes.json();
        setLevels(Array.isArray(levelsData) ? levelsData : levelsData?.levels ?? []);
      }

      if (progressRes.ok) {
        const progressData = await progressRes.json();
        setProgressByLevel(progressData?.progressByLevel ?? progressData ?? {});
      }
    } catch (err) {
      console.error("Greška pri učitavanju nivoa/progresa:", err);
    }
  }

  async function refreshAttempts(levelId = selectedLevel?.id) {
    try {
      const query = levelId ? `?levelId=${encodeURIComponent(levelId)}` : "";
      const res = await fetch(`/api/attempts${query}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        setAttempts(Array.isArray(data) ? data : data?.attempts ?? []);
      }
    } catch (err) {
      console.error("Greška pri učitavanju pokušaja:", err);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }
      setUser(null);
      setLevels([]);
      setProgressByLevel({});
      setAttempts([]);
      setSelectedLevelId(null);
      setHasManuallySelected(false);
      setAutoAdvanceMsg("");
      setFeedback("");
    }
  }

  useEffect(() => {
    loadCurrentUser();
    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (user) {
      refreshLevelsAndProgress();
    }
  }, [user]);

  useEffect(() => {
    if (user && selectedLevel?.id) {
      refreshAttempts(selectedLevel.id);
    }
  }, [user, selectedLevel?.id]);

  // 1. Prvi inicijalni izbor: prvi nivo koji nije rešen
  useEffect(() => {
    if (!levels.length || hasManuallySelected) return;

    const firstUnsolved = levels.find(
      (lvl) => !isSolvedStatus(progressByLevel?.[lvl.id]?.status)
    );

    setSelectedLevelId((prev) => prev ?? (firstUnsolved ?? levels[0]).id);
  }, [levels, progressByLevel, hasManuallySelected]);

  // 2. Ručni izbor samo ako je nivo otključan
  function handleSelectLevel(levelId) {
    const idx = levels.findIndex((lvl) => lvl.id === levelId);
    if (idx < 0 || !isLevelUnlocked(levels, progressByLevel, idx)) {
      setFeedback("Prvo reši prethodni nivo da bi otključao ovaj.");
      return;
    }

    setHasManuallySelected(true);
    setAutoAdvanceMsg("");
    setFeedback("");
    setSelectedLevelId(levelId);
  }

  // 3. Callback posle uspešnog slanja tačne komande
  async function handleAttemptSolved(currentLevelId) {
    await Promise.all([
      refreshLevelsAndProgress(),
      refreshAttempts(currentLevelId),
    ]);

    const idx = levels.findIndex((lvl) => lvl.id === currentLevelId);
    const nextLevel = idx >= 0 ? levels[idx + 1] : null;

    if (nextLevel) {
      setAutoAdvanceMsg(`Tačno! Prelazim na Nivo ${nextLevel.order ?? idx + 2}...`);
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current);
      }
      advanceTimeoutRef.current = setTimeout(() => {
        setHasManuallySelected(false);
        setSelectedLevelId(nextLevel.id);
        setAutoAdvanceMsg("");
      }, 1000);
    } else {
      setAutoAdvanceMsg("Bravo, završio si sve nivoe!");
    }
  }

  async function handleSubmitCommand(e) {
    e.preventDefault();
    if (!selectedLevel || !selectedUnlocked || !command.trim() || submitting) {
      return;
    }

    setSubmitting(true);
    setFeedback("");

    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          levelId: selectedLevel.id,
          command: command.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 403) {
        setFeedback(data.message ?? "Ovaj nivo je zaključan.");
        return;
      }

      const passed = Boolean(data.passed ?? data.correct ?? data.solved);

      setCommand("");
      await refreshAttempts(selectedLevel.id);

      if (passed) {
        setFeedback(data.message ?? "Tačan odgovor!");
        await handleAttemptSolved(selectedLevel.id);
      } else {
        setFeedback(data.message ?? "Netačno, pokušaj ponovo.");
      }
    } catch (err) {
      console.error("Greška pri slanju komande:", err);
      setFeedback("Greška u komunikaciji sa serverom.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Provera sesije...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(loggedUser) => {
          setUser(loggedUser);
          setHasManuallySelected(false);
          setSelectedLevelId(null);
        }}
      />
    );
  }

  const displayName =
    user.username ?? user.name ?? user.email ?? "Korisnik";

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight">GitRescue</h1>
          <span className="text-xs text-slate-400">Interaktivni Git lab</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs">
            <span className="text-slate-400">Profil: </span>
            <span className="font-medium text-slate-100">{displayName}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500"
          >
            Odjavi se
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          {autoAdvanceMsg && (
            <div className="mb-3 rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-3 py-2 text-xs text-emerald-200">
              {autoAdvanceMsg}
            </div>
          )}

          <LevelBoard
            levels={levels}
            selectedLevelId={selectedLevel?.id ?? null}
            progressByLevel={progressByLevel}
            onSelectLevel={handleSelectLevel}
          />
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h2 className="text-base font-semibold">
              {selectedLevel
                ? selectedLevel.title ?? selectedLevel.name
                : "Učitavanje nivoa..."}
            </h2>
            {selectedLevel?.description && (
              <p className="mt-1 text-sm text-slate-300">
                {selectedLevel.description}
              </p>
            )}

            <form onSubmit={handleSubmitCommand} className="mt-4 flex gap-2">
              <input
                type="text"
                value={command}
                disabled={!selectedLevel || !selectedUnlocked || submitting}
                onChange={(e) => setCommand(e.target.value)}
                placeholder={
                  selectedUnlocked
                    ? "Upiši git komandu..."
                    : "Reši prethodni nivo za otključavanje"
                }
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={submitting || !selectedLevel || !selectedUnlocked}
                className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-sky-400 disabled:opacity-50"
              >
                {submitting ? "Slanje..." : "Pošalji"}
              </button>
            </form>

            {feedback && (
              <p className="mt-3 text-xs text-slate-200">{feedback}</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-200">
              Istorija pokušaja
            </h3>
            {attempts.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nema pokušaja za ovaj nivo.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {attempts.map((att, i) => (
                  <li
                    key={att.id ?? i}
                    className="flex items-center justify-between rounded bg-slate-950/70 px-3 py-1.5"
                  >
                    <code className="text-slate-200">
                      {att.command ?? att.input ?? ""}
                    </code>
                    <span
                      className={
                        att.passed ? "text-emerald-400" : "text-rose-400"
                      }
                    >
                      {att.passed ? "Tačno" : "Netačno"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}