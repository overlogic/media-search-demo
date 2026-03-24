"use client";

import { Badge } from "@/components/ui/badge";
import { highlightText } from "@/lib/highlight";
import type { MediaItem } from "@/lib/types";

export function ResultsList({ items, query }: { items: MediaItem[]; query: string }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <p className="text-lg font-medium">No results found</p>
        <p className="text-sm">Try adjusting your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        const segments = highlightText(item.description, query);
        return (
          <article key={item.id} className="rounded-lg border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-relaxed">
                  {segments.map((seg, i) =>
                    seg.highlighted ? (
                      <mark key={`${i}-${seg.text}`} className="rounded bg-yellow-200 px-0.5 dark:bg-yellow-800">
                        {seg.text}
                      </mark>
                    ) : (
                      <span key={`${i}-${seg.text}`}>{seg.text}</span>
                    )
                  )}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {item.credits.map((credit) => (
                    <Badge key={credit} variant="outline" className="text-xs">
                      {credit}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="shrink-0 text-right text-xs text-muted-foreground">
                <p className="font-mono">{item.id}</p>
                <p className="mt-1">{item.date}</p>
                <p className="mt-1">{item.width && item.height ? `${item.width} × ${item.height}` : "unknown"}</p>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
