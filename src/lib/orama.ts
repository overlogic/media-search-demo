import type { AnyOrama } from "@orama/orama";
import { create, upsert, search } from "@orama/orama";
import type { MediaItem, SearchParams, SearchResult } from "./types";
import { convertRawItem } from "./convert";
import type { RawMediaItem } from "./schemas";
import { rawMediaItemsSchema } from "./schemas";

const schema = {
  description: "string",
  credits: "enum[]",
  id: "string",
  dateTimestamp: "number",
  date: "string",
  height: "number",
  width: "number",
} as const;

interface AnalyticsData {
  searchCount: number;
  totalResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  keywordCounts: Map<string, number>;
}

const globalStore = globalThis as typeof globalThis & {
  __oramaDb?: AnyOrama;
  __oramaCredits?: Set<string>;
  __analytics?: AnalyticsData;
};

function getAnalyticsStore(): AnalyticsData {
  if (!globalStore.__analytics) {
    globalStore.__analytics = {
      searchCount: 0,
      totalResponseTime: 0,
      minResponseTime: Number.POSITIVE_INFINITY,
      maxResponseTime: 0,
      keywordCounts: new Map(),
    };
  }
  return globalStore.__analytics;
}

function trackSearch(responseTimeMs: number, query: string | undefined) {
  const analytics = getAnalyticsStore();

  analytics.searchCount++;
  analytics.totalResponseTime += responseTimeMs;
  if (responseTimeMs < analytics.minResponseTime) analytics.minResponseTime = responseTimeMs;
  if (responseTimeMs > analytics.maxResponseTime) analytics.maxResponseTime = responseTimeMs;

  const keyword = query?.trim().toLowerCase();
  if (keyword) {
    const count = analytics.keywordCounts.get(keyword) ?? 0;
    analytics.keywordCounts.set(keyword, count + 1);
  }
}

export interface Analytics {
  searchCount: number;
  avgResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  topKeywords: { keyword: string; count: number }[];
}

export function getAnalytics(): Analytics {
  const analytics = getAnalyticsStore();

  const sorted = Array.from(analytics.keywordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([keyword, count]) => ({ keyword, count }));

  return {
    searchCount: analytics.searchCount,
    avgResponseTime: analytics.searchCount > 0 ? analytics.totalResponseTime / analytics.searchCount : 0,
    minResponseTime: analytics.searchCount > 0 ? analytics.minResponseTime : 0,
    maxResponseTime: analytics.maxResponseTime,
    topKeywords: sorted,
  };
}

function getCreditsSet(): Set<string> {
  if (!globalStore.__oramaCredits) {
    globalStore.__oramaCredits = new Set<string>();
  }
  return globalStore.__oramaCredits;
}

function getOrCreateDb() {
  if (!globalStore.__oramaDb) {
    globalStore.__oramaDb = create({ schema, sort: { enabled: true } });
  }
  return globalStore.__oramaDb;
}

function upsertItem(orama: AnyOrama, item: MediaItem) {
  upsert(orama, {
    description: item.description,
    credits: item.credits,
    id: String(item.id),
    dateTimestamp: item.dateTimestamp,
    date: item.date,
    height: item.height,
    width: item.width,
  });
  const creditsSet = getCreditsSet();
  for (const credit of item.credits) {
    creditsSet.add(credit);
  }
}

export function loadAndPopulate(fileContent: string) {
  const parsed = JSON.parse(fileContent);
  const result = rawMediaItemsSchema.safeParse(parsed);
  if (!result.success) {
    const errors = result.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`);
    throw new Error(`Invalid media items file:\n${errors.join("\n")}`);
  }
  const items = Array.isArray(result.data) ? result.data : [result.data];
  const orama = getOrCreateDb();
  for (const raw of items) {
    upsertItem(orama, convertRawItem(raw));
  }
}

export async function searchMedia(params: SearchParams): Promise<SearchResult> {
  const startTime = performance.now();
  const orama = getOrCreateDb();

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

  const responseTime = performance.now() - startTime;
  trackSearch(responseTime, params.query);

  return {
    items,
    total: result.count,
    query: params,
  };
}

export function insertItems(rawItems: RawMediaItem[]) {
  const orama = getOrCreateDb();
  for (const raw of rawItems) {
    upsertItem(orama, convertRawItem(raw));
  }
}

export function getAllCredits(): string[] {
  return Array.from(getCreditsSet()).sort();
}
