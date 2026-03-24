import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default function AnalyticsPage() {
  const analytics = getAnalytics();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <Link href="/"><Button variant="outline">Back</Button></Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Searches" value={analytics.searchCount.toLocaleString()} />
        <StatCard label="Avg Response Time" value={`${analytics.avgResponseTime.toFixed(1)} ms`} />
        <StatCard label="Min Response Time" value={`${analytics.minResponseTime.toFixed(1)} ms`} />
        <StatCard label="Max Response Time" value={`${analytics.maxResponseTime.toFixed(1)} ms`} />
      </div>

      <h2 className="mb-4 text-lg font-semibold">Top Keywords</h2>
      {analytics.topKeywords.length === 0 ? (
        <p className="text-sm text-muted-foreground">No search queries recorded yet.</p>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-gray-100">
                <th className="px-4 py-2 text-left font-medium">#</th>
                <th className="px-4 py-2 text-left font-medium">Keyword</th>
                <th className="px-4 py-2 text-right font-medium">Count</th>
              </tr>
            </thead>
            <tbody>
              {analytics.topKeywords.map((entry, i) => (
                <tr key={entry.keyword} className="border-b last:border-b-0">
                  <td className="px-4 py-2 text-muted-foreground">{i + 1}</td>
                  <td className="px-4 py-2">{entry.keyword}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{entry.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
