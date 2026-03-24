"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { insertMediaAction, type InsertState } from "./actions";

const initialState: InsertState = { status: "idle" };

export function InsertForm() {
  const [state, action, isPending] = useActionState(insertMediaAction, initialState);
  const router = useRouter();

  if (state.status === "success") {
    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-green-500/50 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
          Successfully inserted {state.count} item{state.count !== 1 && "s"}.
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => router.push("/")}>
            Back
          </Button>
          <Button
            onClick={() => {
              // Reset by navigating to same page (server re-render resets useActionState)
              router.refresh();
              window.location.reload();
            }}
          >
            Start over
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="json" className="text-sm font-medium">
          JSON
        </label>
        <textarea
          id="json"
          name="json"
          rows={16}
          className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          placeholder={'{\n  "suchtext": "Description...",\n  "bildnummer": "0012345678",\n  "fotografen": "IMAGO / Author",\n  "datum": "01.01.2024",\n  "hoehe": "2460",\n  "breite": "3643"\n}'}
          disabled={isPending}
        />
      </div>

      {state.status === "error" && (
        <ul className="space-y-1 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {state.errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className="flex gap-3">
        <Button variant="outline" type="button" onClick={() => router.push("/")} disabled={isPending}>
          Back
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Inserting..." : "Insert"}
        </Button>
      </div>
    </form>
  );
}
