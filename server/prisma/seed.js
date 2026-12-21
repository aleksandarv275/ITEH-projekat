import "dotenv/config";
import { prisma } from "../src/db.js";

async function main() {
  const userRole = await prisma.role.upsert({
    where: { name: "USER" },
    update: {},
    create: { name: "USER" },
  });

  await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN" },
  });

  const author = await prisma.user.findFirst({
    orderBy: { id: "asc" },
  });

  if (!author) {
    console.log("Nema korisnika u bazi — preskačem seed nivoa.");
    return;
  }

  const levels = [
    {
      slug: "undo-last-commit",
      title: "Vrati poslednji commit",
      description: "Zadrži izmene u radnom direktorijumu, ali pomeri HEAD unazad za jedan commit.",
      difficulty: "easy",
      initialStateJson: { head: "c2", commits: ["c1", "c2"] },
      goalStateJson: { head: "c1", commits: ["c1", "c2"] },
      createdById: author.id,
    },
    {
      slug: "checkout-hotfix",
      title: "Prebaci se na hotfix granu",
      description: "Napravi ili prebaci se na granu hotfix/login.",
      difficulty: "easy",
      initialStateJson: { branch: "main", branches: ["main"] },
      goalStateJson: { branch: "hotfix/login", branches: ["main", "hotfix/login"] },
      createdById: author.id,
    },
    {
      slug: "abort-merge",
      title: "Prekini konflikt merge",
      description: "Bezbedno otkaži merge koji je u toku.",
      difficulty: "medium",
      initialStateJson: { merging: true, branch: "main" },
      goalStateJson: { merging: false, branch: "main" },
      createdById: author.id,
    },
  ];

  for (const level of levels) {
    await prisma.level.upsert({
      where: { slug: level.slug },
      update: {
        title: level.title,
        description: level.description,
        difficulty: level.difficulty,
        initialStateJson: level.initialStateJson,
        goalStateJson: level.goalStateJson,
      },
      create: level,
    });
  }

  console.log("Seed uspešno završen.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });