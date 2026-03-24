"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SortToggle({
  sort,
  onChange,
}: {
  sort: string | undefined;
  onChange: (sort: string | undefined) => void;
}) {
  function cycle() {
    if (!sort) {
      onChange("date_desc");
    } else if (sort === "date_desc") {
      onChange("date_asc");
    } else {
      onChange(undefined);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-muted-foreground">Sort</label>
      <Button variant="outline" size="sm" onClick={cycle} className="h-9 gap-1.5">
        {!sort && <ArrowUpDown className="size-4" />}
        {sort === "date_desc" && <ArrowDown className="size-4" />}
        {sort === "date_asc" && <ArrowUp className="size-4" />}
        <span>Date {sort === "date_desc" ? "(newest)" : sort === "date_asc" ? "(oldest)" : "(relevance)"}</span>
      </Button>
    </div>
  );
}
