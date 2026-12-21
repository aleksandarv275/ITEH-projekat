import "dotenv/config";
import express from "express";
import cors from "cors";
import { prisma } from "./db.js";
import authRoutes from "./routes/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import levelsRoutes from "./routes/levels.js"
import progressRoutes from "./routes/progress.js";
import attemptsRoutes from "./routes/attempts.js";



const app = express();
const PORT = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use("/api/levels", levelsRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/attempts", attemptsRoutes);
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "gitrescue-server" });
});

app.get("/health/db", async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", db: "connected" });
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});