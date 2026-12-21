import { Router } from "express";
import { prisma } from "../db.js";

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

export default router;