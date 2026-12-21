import { Router } from "express";
import { prisma } from "../db.js";
import { validateLevelCommand } from "../utils/validateCommand.js";

const router = Router();

function formatLevelSummary(level) {
  return {
    id: level.id,
    slug: level.slug,
    title: level.title,
    description: level.description,
    difficulty: level.difficulty,
    createdAt: level.createdAt,
    createdBy: level.createdBy
      ? { id: level.createdBy.id, username: level.createdBy.username }
      : null,
  };
}

// GET /api/levels - lista svih nivoa (opciono ?difficulty=easy)
router.get("/", async (req, res, next) => {
  try {
    const { difficulty } = req.query;
    const where =
      typeof difficulty === "string" && difficulty.trim()
        ? { difficulty: difficulty.trim() }
        : undefined;

    const levels = await prisma.level.findMany({
      where,
      orderBy: { id: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        difficulty: true,
        createdAt: true,
        createdBy: {
          select: { id: true, username: true },
        },
      },
    });

    return res.json({
      levels: levels.map(formatLevelSummary),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/levels/:slugOrId - detalji nivoa (po slug-u ili numeričkom id-u)
router.get("/:slugOrId", async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isNumericId = /^\d+$/.test(slugOrId);

    const level = await prisma.level.findUnique({
      where: isNumericId ? { id: Number(slugOrId) } : { slug: slugOrId },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        difficulty: true,
        initialStateJson: true,
        goalStateJson: true,
        createdAt: true,
        createdBy: {
          select: { id: true, username: true },
        },
      },
    });

    if (!level) {
      return res.status(404).json({ error: "Nivo nije pronađen" });
    }

    return res.json({
      level: {
        ...formatLevelSummary(level),
        initialStateJson: level.initialStateJson,
        goalStateJson: level.goalStateJson,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/levels/:slugOrId/check - validacija komande i ažuriranje progresa
router.post("/:slugOrId/check", async (req, res, next) => {
  try {
    const { slugOrId } = req.params;
    const isNumericId = /^\d+$/.test(slugOrId);
    const command = req.body?.command ?? "";
    const userId = req.user?.id; // prilagodi ako auth middleware koristi drugo polje

    const level = await prisma.level.findUnique({
      where: isNumericId ? { id: Number(slugOrId) } : { slug: slugOrId },
      select: { id: true, slug: true },
    });

    if (!level) {
      return res.status(404).json({ error: "Nivo nije pronađen" });
    }

    const check = validateLevelCommand(level.slug || level.id, command);

    if (!userId) {
      return res.json({
        passed: check.ok,
        reason: check.reason,
        levelId: level.id,
      });
    }

    // Prilagodi naziv modela (npr. prisma.progress) i kolone ako se razlikuju u schema.prisma
    const existing = await prisma.progress.findFirst({
      where: { userId, levelId: level.id },
    });

    const nextAttempts =
      (existing?.attemptsCount ?? existing?.attempts_count ?? 0) + 1;
    const prevStatus = existing?.status ?? "not_started";
    const nextStatus =
      check.ok || prevStatus === "completed" ? "completed" : "in_progress";

    const updated = existing
      ? await prisma.progress.update({
          where: { id: existing.id },
          data: {
            attemptsCount: nextAttempts,
            status: nextStatus,
          },
        })
      : await prisma.progress.create({
          data: {
            userId,
            levelId: level.id,
            attemptsCount: nextAttempts,
            status: nextStatus,
          },
        });

    return res.json({
      passed: check.ok,
      reason: check.reason,
      status: updated.status,
      attemptsCount: updated.attemptsCount ?? nextAttempts,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;