"use server";

import { insertItems } from "@/lib/orama";
import { rawMediaItemsSchema } from "@/lib/schemas";

export type InsertState =
  | { status: "idle" }
  | { status: "error"; errors: string[] }
  | { status: "success"; count: number };

export async function insertMediaAction(prevState: InsertState, formData: FormData): Promise<InsertState> {
  const raw = formData.get("json");
  if (typeof raw !== "string" || raw.trim() === "") {
    return { status: "error", errors: ["JSON input is required."] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "error", errors: ["Invalid JSON — could not parse input."] };
  }

  const result = rawMediaItemsSchema.safeParse(parsed);
  if (!result.success) {
    const errors = result.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`);
    return { status: "error", errors };
  }

  const items = Array.isArray(result.data) ? result.data : [result.data];
  insertItems(items);
  return { status: "success", count: items.length };
}
