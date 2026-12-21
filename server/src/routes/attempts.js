import { Router } from "express";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

function formatAttempt(attempt) {
  return {
    id: attempt.id,
    levelId: attempt.levelId,
    commandText: attempt.commandText,
    isValid: attempt.isValid,
    createdAt: attempt.createdAt,
    level: attempt.level
      ? {
          id: attempt.level.id,
          slug: attempt.level.slug,
          title: attempt.level.title,
        }
      : undefined,
  };
}

// GET /api/attempts - istorija pokušaja (opciono ?levelId=1&limit=50)
router.get("/", async (req, res, next) => {
  try {
    const userId = Number(req.user.sub);
    const { levelId, limit } = req.query;

    const where = { userId };
    if (levelId !== undefined) {
      const parsedLevelId = Number(levelId);
      if (!Number.isInteger(parsedLevelId) || parsedLevelId <= 0) {
        return res.status(400).json({ error: "Neispravan levelId" });
      }
      where.levelId = parsedLevelId;
    }

    const take = Math.min(Math.max(Number(limit) || 50, 1), 200);

    const attempts = await prisma.attempt.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      include: {
        level: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    return res.json({
      attempts: attempts.map(formatAttempt),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/attempts - upis novog pokušaja komande
router.post("/", async (req, res, next) => {
  try {
    const userId = Number(req.user.sub);
    const { levelId, commandText, isValid } = req.body || {};

    const parsedLevelId = Number(levelId);
    if (!Number.isInteger(parsedLevelId) || parsedLevelId <= 0) {
      return res.status(400).json({ error: "Neispravan levelId" });
    }
    if (typeof commandText !== "string" || !commandText.trim()) {
      return res.status(400).json({ error: "commandText je obavezan" });
    }
    if (typeof isValid !== "boolean") {
      return res.status(400).json({ error: "isValid mora biti boolean" });
    }

    const levelExists = await prisma.level.findUnique({
      where: { id: parsedLevelId },
      select: { id: true },
    });
    if (!levelExists) {
      return res.status(404).json({ error: "Nivo nije pronađen" });
    }

    const attempt = await prisma.attempt.create({
      data: {
        userId,
        levelId: parsedLevelId,
        commandText: commandText.trim(),
        isValid,
      },
      include: {
        level: {
          select: { id: true, slug: true, title: true },
        },
      },
    });

    return res.status(201).json({ attempt: formatAttempt(attempt) });
  } catch (err) {
    return next(err);
  }
});

export default router;