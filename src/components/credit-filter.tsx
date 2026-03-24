"use client";

import { ChevronsUpDown, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function CreditFilter({
  allCredits,
  selected,
  onChange,
}: {
  allCredits: string[];
  selected: string[];
  onChange: (credits: string[]) => void;
}) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => allCredits, [allCredits]);

  function toggleCredit(credit: string) {
    if (selected.includes(credit)) {
      onChange(selected.filter((c) => c !== credit));
    } else {
      onChange([...selected, credit]);
    }
  }

  function removeCredit(credit: string) {
    onChange(selected.filter((c) => c !== credit));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-muted-foreground">Credits</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" className="h-9 justify-between font-normal" />}>
          <span className="truncate text-muted-foreground">
            {selected.length > 0 ? `${selected.length} selected` : "Filter by credit..."}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search credits..." />
            <CommandList>
              <CommandEmpty>No credits found.</CommandEmpty>
              <CommandGroup>
                {filtered.map((credit) => (
                  <CommandItem
                    key={credit}
                    value={credit}
                    onSelect={() => toggleCredit(credit)}
                    data-checked={selected.includes(credit)}
                  >
                    {credit}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selected.map((credit) => (
            <Badge key={credit} variant="secondary" className="gap-1 pr-1">
              {credit}
              <button
                type="button"
                onClick={() => removeCredit(credit)}
                className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                aria-label={`Remove ${credit}`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
