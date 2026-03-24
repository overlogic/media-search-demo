"use client";

import { ChartNoAxesCombined, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { getCredits, searchMedia } from "@/app/actions";
import { Button } from "@/components/ui/button";
import type { SearchResult } from "@/lib/types";
import { CreditFilter } from "./credit-filter";
import { DateRangeFilter } from "./date-range-filter";
import { Pagination } from "./pagination";
import { ResultsList } from "./results-list";
import { SearchInput } from "./search-input";
import { SortToggle } from "./sort-toggle";

const LIMIT = 20;

export function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [result, setResult] = useState<SearchResult | null>(null);
  const [allCredits, setAllCredits] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const query = searchParams.get("q") ?? "";
  const credits = searchParams.getAll("credit");
  const dateFrom = searchParams.get("dateFrom") ?? "";
  const dateTo = searchParams.get("dateTo") ?? "";
  const sort = searchParams.get("sort") as "date_asc" | "date_desc" | undefined;
  const offset = Number(searchParams.get("offset") ?? "0");

  const updateParams = useCallback(
    (updates: Record<string, string | string[] | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        params.delete(key);
        if (value === undefined || value === "") continue;
        if (Array.isArray(value)) {
          for (const v of value) params.append(key, v);
        } else {
          params.set(key, value);
        }
      }

      // Reset offset when changing filters
      if (!("offset" in updates)) {
        params.delete("offset");
      }

      router.push(`?${params.toString()}`, { scroll: false });
    },
    [searchParams, router],
  );

  // Fetch credits once on mount
  useEffect(() => {
    getCredits().then(setAllCredits);
  }, []);

  // Perform search whenever URL params change
  const queryReady = query.length >= 3;
  const hasActiveSearch = queryReady || credits.length > 0 || dateFrom !== "" || dateTo !== "";

  useEffect(() => {
    const q = searchParams.get("q") ?? "";
    const c = searchParams.getAll("credit");
    const df = searchParams.get("dateFrom") ?? "";
    const dt = searchParams.get("dateTo") ?? "";
    const s = searchParams.get("sort") as "date_asc" | "date_desc" | undefined;
    const o = Number(searchParams.get("offset") ?? "0");

    const qReady = q.length >= 3;
    if (!qReady && c.length === 0 && df === "" && dt === "") {
      setResult(null);
      return;
    }
    startTransition(async () => {
      try {
        setError(null);
        const res = await searchMedia({
          query: qReady ? q : undefined,
          credits: c.length > 0 ? c : undefined,
          dateFrom: df || undefined,
          dateTo: dt || undefined,
          sort: s || undefined,
          limit: LIMIT,
          offset: o,
        });
        setResult(res);
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }, [searchParams]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Media Search</h1>
        <div className="flex items-center gap-2">
          <Link href="/analytics" title="Analytics">
            <Button variant="ghost" size="icon">
              <ChartNoAxesCombined className="size-5" />
            </Button>
          </Link>
          <Link href="/insert" title="Insert">
            <Button variant="ghost" size="icon">
              <Plus className="size-5" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="mb-6 space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SearchInput value={query} onChange={(q) => updateParams({ q })} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/")}
            title="Reset"
            disabled={!hasActiveSearch}
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-4">
          <CreditFilter allCredits={allCredits} selected={credits} onChange={(c) => updateParams({ credit: c })} />
          <DateRangeFilter
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={(v) => updateParams({ dateFrom: v })}
            onDateToChange={(v) => updateParams({ dateTo: v })}
          />
          <SortToggle sort={sort} onChange={(s) => updateParams({ sort: s })} />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {!hasActiveSearch && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <p className="text-lg font-medium">Enter a search term or apply filters to find media items.</p>
        </div>
      )}

      {hasActiveSearch && (
        <div className="mb-4 text-sm text-muted-foreground">
          {isPending ? (
            "Searching..."
          ) : result ? (
            <>
              {result.total} result{result.total !== 1 && "s"} found
            </>
          ) : null}
        </div>
      )}

      <div className={isPending ? "opacity-60 transition-opacity" : ""}>
        {result && <ResultsList items={result.items} query={query} />}
      </div>

      {result && (
        <div className="mt-6">
          <Pagination
            total={result.total}
            limit={LIMIT}
            offset={offset}
            onChange={(o) => updateParams({ offset: String(o) })}
          />
        </div>
      )}
    </div>
  );
}
