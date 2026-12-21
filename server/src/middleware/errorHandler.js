export function errorHandler(err, req, res, next) {
  console.error("API ERROR:", err);

  if (err?.code === "P2002") {
    return res.status(409).json({ error: "Zapis sa tim podatkom već postoji" });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({ error: "Traženi zapis nije pronađen" });
  }

  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? "Interna greška servera" : err.message,
  });
}