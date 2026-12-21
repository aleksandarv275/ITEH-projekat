import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();

function formatUser(user) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    createdAt: user.createdAt,
    role: user.role ? { id: user.role.id, name: user.role.name } : null,
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const { email, password, username } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email i lozinka su obavezni" });
    }

    const defaultRole = await prisma.role.findFirst({
      where: { name: { in: ["USER", "User", "MEMBER", "Member"] } },
    });
    if (!defaultRole) {
      return res
        .status(500)
        .json({ error: "Podrazumevana uloga (role) ne postoji u bazi" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const baseUsername = (username || normalizedEmail.split("@")[0])
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9._-]/g, "_");

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        username: baseUsername,
        passwordHash,
        role: { connect: { id: defaultRole.id } },
      },
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
      },
    });

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email i lozinka su obavezni" });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { role: { select: { id: true, name: true } } },
    });
    if (!user) {
      return res.status(401).json({ error: "Pogrešan email ili lozinka" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Pogrešan email ili lozinka" });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.get("/me", authMiddleware, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.user.sub) },
      select: {
        id: true,
        email: true,
        username: true,
        createdAt: true,
        role: { select: { id: true, name: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "Korisnik nije pronađen" });
    }

    return res.json({ user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
});

export default router;