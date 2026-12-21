import { Router } from "express";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

function formatProgress(item) {
  return {
    id: item.id,
    status: item.status,
    attemptsCount: item.attemptsCount,
    solvedAt: item.solvedAt,
    level: item.level
      ? {
          id: item.level.id,
          slug: item.level.slug,
          title: item.level.title,
          difficulty: item.level.difficulty,
        }
      : undefined,
  };
}

// GET /api/progress - sav progres ulogovanog korisnika
router.get("/", async (req, res, next) => {
  try {
    const userId = Number(req.user.sub);

    const progress = await prisma.progress.findMany({
      where: { userId },
      orderBy: { levelId: "asc" },
      include: {
        level: {
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
          },
        },
      },
    });

    return res.json({
      progress: progress.map(formatProgress),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/progress/:levelId - upis ili ažuriranje progresa za nivo
router.post("/:levelId", async (req, res, next) => {
  try {
    const userId = Number(req.user.sub);
    const levelId = Number(req.params.levelId);

    if (!Number.isInteger(levelId) || levelId <= 0) {
      return res.status(400).json({ error: "Neispravan levelId" });
    }

    const { status, incrementAttempts = false } = req.body || {};
    const allowedStatuses = ["in_progress", "solved"];
    if (!allowedStatuses.includes(status)) {
      return res
        .status(400)
        .json({ error: "Dozvoljeni statusi su: in_progress, solved" });
    }

    const levelExists = await prisma.level.findUnique({
      where: { id: levelId },
      select: { id: true },
    });
    if (!levelExists) {
      return res.status(404).json({ error: "Nivo nije pronađen" });
    }

    const existing = await prisma.progress.findUnique({
      where: {
        userId_levelId: { userId, levelId },
      },
    });

    const solvedAt =
      status === "solved" ? existing?.solvedAt || new Date() : existing?.solvedAt ?? null;

    const progress = await prisma.progress.upsert({
      where: {
        userId_levelId: { userId, levelId },
      },
      create: {
        userId,
        levelId,
        status,
        attemptsCount: incrementAttempts ? 1 : 0,
        solvedAt: status === "solved" ? new Date() : null,
      },
      update: {
        status: existing?.status === "solved" ? "solved" : status,
        attemptsCount: incrementAttempts ? { increment: 1 } : undefined,
        solvedAt,
      },
      include: {
        level: {
          select: {
            id: true,
            slug: true,
            title: true,
            difficulty: true,
          },
        },
      },
    });

    return res.json({ progress: formatProgress(progress) });
  } catch (err) {
    return next(err);
  }
});

export default router;