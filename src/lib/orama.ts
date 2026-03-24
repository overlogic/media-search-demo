import type { AnyOrama } from "@orama/orama";
import { create, insert, search } from "@orama/orama";
import mediaItems from "@/data/media-items.json";
import type { MediaItem, SearchParams, SearchResult } from "./types";

const schema = {
  description: "string",
  credits: "enum[]",
  id: "string",
  dateTimestamp: "number",
  date: "string",
  height: "number",
  width: "number",
} as const;

let db: AnyOrama | null = null;

async function getDb() {
  if (db) return db;

  db = create({
    schema,
    sort: {
      enabled: true,
    },
  });

  for (const item of mediaItems) {
    insert(db, {
      description: item.description,
      credits: item.credits,
      id: String(item.id),
      dateTimestamp: new Date(item.date).getTime(),
      date: item.date,
      height: (item as Record<string, unknown>).height ?? 0,
      width: (item as Record<string, unknown>).width ?? 0,
    });
  }

  return db;
}

export async function searchMedia(params: SearchParams): Promise<SearchResult> {
  const orama = await getDb();

  const where: Record<string, unknown> = {};

  if (params.credits && params.credits.length > 0) {
    where.credits = { containsAny: params.credits };
  }

  if (params.dateFrom || params.dateTo) {
    const from = params.dateFrom ? new Date(params.dateFrom).getTime() : 0;
    const to = params.dateTo ? new Date(params.dateTo).getTime() : Date.now();
    where.dateTimestamp = { between: [from, to] };
  }

  const limit = params.limit ?? 20;
  const offset = params.offset ?? 0;

  const result = await search(orama, {
    term: params.query || "",
    properties: params.query ? ["description", "id"] : undefined,
    boost: params.query ? { description: 2, id: 0.5 } : undefined,
    where: Object.keys(where).length > 0 ? where : undefined,
    sortBy:
      params.sort === "date_asc"
        ? { property: "dateTimestamp", order: "ASC" }
        : params.sort === "date_desc"
          ? { property: "dateTimestamp", order: "DESC" }
          : undefined,
    limit,
    offset,
  });

  const items: MediaItem[] = result.hits.map((hit) => {
    const doc = hit.document as Record<string, unknown>;
    return {
      id: Number(doc.id),
      description: doc.description as string,
      credits: doc.credits as string[],
      date: doc.date as string,
      dateTimestamp: doc.dateTimestamp as number,
      height: doc.height as number,
      width: doc.width as number,
    };
  });

  return {
    items,
    total: result.count,
    query: params,
  };
}

export function getAllCredits(): string[] {
  const creditsSet = new Set<string>();
  for (const item of mediaItems) {
    for (const credit of item.credits) {
      creditsSet.add(credit);
    }
  }
  return Array.from(creditsSet).sort();
}
