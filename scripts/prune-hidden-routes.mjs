import { rmSync } from "node:fs";
import { resolve } from "node:path";

function isEnabled(value) {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes" || v === "on";
}

const hiddenDirs = [
  { flag: process.env.NEXT_PUBLIC_ENABLE_OPEN_ROLES, dir: "out/jobs" },
  { flag: process.env.NEXT_PUBLIC_ENABLE_YASMIN_PAGE, dir: "out/yasmin" },
];

for (const { flag, dir } of hiddenDirs) {
  if (!isEnabled(flag)) {
    rmSync(resolve(process.cwd(), dir), { recursive: true, force: true });
  }
}
