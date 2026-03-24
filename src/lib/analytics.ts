interface AnalyticsData {
  searchCount: number;
  totalResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  keywordCounts: Map<string, number>;
}

const globalStore = globalThis as typeof globalThis & {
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

export function trackSearch(responseTimeMs: number, query: string | undefined) {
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
