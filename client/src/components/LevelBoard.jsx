import { useEffect, useState } from "react";
import { gameApi } from "../api/game";

export function LevelBoard() {
  const [levels, setLevels] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [commandText, setCommandText] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadBoard() {
    setLoading(true);
    setError("");
    try {
      const [levelsRes, progressRes] = await Promise.all([
        gameApi.getLevels(),
        gameApi.getProgress(),
      ]);

      const levelList = levelsRes.levels || levelsRes || [];
      const progressList = progressRes.progress || progressRes || [];

      const map = {};
      for (const item of progressList) {
        map[item.levelId] = item;
      }

      setLevels(levelList);
      setProgressMap(map);

      if (levelList.length > 0) {
        setSelectedLevel((prev) => {
          if (!prev) return levelList[0];
          return levelList.find((l) => l.id === prev.id) || levelList[0];
        });
      }
    } catch (err) {
      setError(err.message || "Greška pri učitavanju nivoa");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBoard();
  }, []);

  async function handleSubmitCommand(e) {
    e.preventDefault();
    if (!selectedLevel || !commandText.trim()) return;

    setSaving(true);
    setError("");
    setStatusMsg("");

    const cmd = commandText.trim();
    const isValid = cmd.startsWith("git ");

    try {
      await gameApi.createAttempt({
        levelId: selectedLevel.id,
        commandText: cmd,
        isValid,
      });

      const nextStatus = isValid ? "solved" : "in_progress";
      await gameApi.saveProgress(selectedLevel.id, {
        status: nextStatus,
        incrementAttempts: true,
      });

      setCommandText("");
      setStatusMsg(
        isValid
          ? "Komanda poslata — nivo označen kao rešen."
          : "Komanda zabeležena kao pokušaj."
      );
      await loadBoard();
    } catch (err) {
      setError(err.message || "Greška pri slanju komande");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Učitavanje nivoa i progresa...</p>;
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 24, marginTop: 24 }}>
      <aside style={{ borderRight: "1px solid #ddd", paddingRight: 16 }}>
        <h3>Nivoi</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {levels.map((level) => {
            const p = progressMap[level.id];
            const isSelected = selectedLevel?.id === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => {
                  setSelectedLevel(level);
                  setStatusMsg("");
                  setError("");
                }}
                style={{
                  textAlign: "left",
                  padding: 10,
                  border: isSelected ? "2px solid #111" : "1px solid #ccc",
                  background: p?.status === "solved" ? "#eefaf0" : "#fff",
                  cursor: "pointer",
                }}
              >
                <div><strong>{level.title}</strong></div>
                <small>
                  {level.difficulty} • {p?.status || "not_started"} • pokušaja: {p?.attemptsCount ?? 0}
                </small>
              </button>
            );
          })}
        </div>
      </aside>

      <section>
        {selectedLevel ? (
          <div>
            <h2>{selectedLevel.title}</h2>
            <p>{selectedLevel.description}</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
              <pre style={{ background: "#f5f5f5", padding: 12, overflow: "auto" }}>
                {JSON.stringify(selectedLevel.initialStateJson, null, 2)}
              </pre>
              <pre style={{ background: "#f5f5f5", padding: 12, overflow: "auto" }}>
                {JSON.stringify(selectedLevel.goalStateJson, null, 2)}
              </pre>
            </div>

            <form onSubmit={handleSubmitCommand} style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="npr. git reset --soft HEAD~1"
                value={commandText}
                onChange={(e) => setCommandText(e.target.value)}
                style={{ flex: 1, padding: 8 }}
              />
              <button type="submit" disabled={saving}>
                {saving ? "Slanje..." : "Pošalji komandu"}
              </button>
            </form>

            {statusMsg && <p style={{ color: "green" }}>{statusMsg}</p>}
            {error && <p style={{ color: "crimson" }}>{error}</p>}
          </div>
        ) : (
          <p>Nema nivoa u bazi.</p>
        )}
      </section>
    </div>
  );
}