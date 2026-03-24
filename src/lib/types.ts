export interface MediaItem {
  id: number;
  description: string;
  credits: string[];
  date: string;
  dateTimestamp: number;
  height: number;
  width: number;
}

export interface SearchParams {
  query?: string;
  credits?: string[];
  dateFrom?: string;
  dateTo?: string;
  sort?: "date_asc" | "date_desc";
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  items: MediaItem[];
  total: number;
  query: SearchParams;
}
