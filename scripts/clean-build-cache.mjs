import { rmSync } from "node:fs";
import { join } from "node:path";

const roots = [
  join(process.cwd(), ".next", "cache"),
  join(process.cwd(), ".netlify", ".next", "cache"),
];

for (const dir of roots) {
  try {
    rmSync(dir, { recursive: true, force: true });
    console.log(`[clean-build-cache] removed ${dir}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[clean-build-cache] skip ${dir}: ${message}`);
  }
}
