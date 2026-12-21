const LEVEL_RULES = {
  1: { requiredTokens: ["git", "init"] },
  2: { requiredTokens: ["git", "commit"], mustInclude: ["-m"] },
  3: { requiredTokens: ["git", "checkout"] },
};

export function validateLevelCommand(levelId, rawCommand = "") {
  const command = String(rawCommand).trim().replace(/\s+/g, " ");

  if (!command) {
    return { ok: false, reason: "Unesi Git komandu." };
  }

  if (/[;&|]{1,2}/.test(command)) {
    return {
      ok: false,
      reason: "Dozvoljena je samo jedna komanda (bez ;, && ili |).",
    };
  }

  const rule = LEVEL_RULES[Number(levelId)];
  if (!rule) {
    const validGeneric = command.toLowerCase().startsWith("git ");
    return validGeneric
      ? { ok: true, reason: "Komanda je prihvaćena." }
      : { ok: false, reason: "Komanda mora počinjati sa git." };
  }

  const lower = command.toLowerCase();

  if (!rule.requiredTokens.every((token) => lower.includes(token))) {
    return {
      ok: false,
      reason: `Za ovaj nivo su potrebni delovi: ${rule.requiredTokens.join(", ")}.`,
    };
  }

  if (rule.mustInclude && !rule.mustInclude.every((flag) => lower.includes(flag))) {
    return {
      ok: false,
      reason: `Nedostaje obavezna opcija: ${rule.mustInclude.join(", ")}.`,
    };
  }

  return { ok: true, reason: "Tačno!" };
}