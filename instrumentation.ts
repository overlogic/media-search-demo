export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { existsSync, readFileSync } = require("node:fs") as typeof import("node:fs");
  const { resolve } = require("node:path") as typeof import("node:path");

  if (!process.env.INITIAL_ITEMS) {
    console.warn("[instrumentation] INITIAL_ITEMS not set — starting with empty index");
    return;
  }

  const filePath = resolve(process.env.INITIAL_ITEMS);

  if (!existsSync(filePath)) {
    console.warn(`[instrumentation] Media items file not found: ${filePath} — starting with empty index`);
    return;
  }

  const { loadAndPopulate } = await import("@/lib/orama");
  const content = readFileSync(filePath, "utf-8");
  loadAndPopulate(content);
}
