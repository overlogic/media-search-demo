"use server";

import { getAllCredits as fetchAllCredits, searchMedia as performSearch } from "@/lib/orama";
import type { SearchParams, SearchResult } from "@/lib/types";

export async function searchMedia(params: SearchParams): Promise<SearchResult> {
  return performSearch(params);
}

export async function getCredits(): Promise<string[]> {
  return fetchAllCredits();
}
