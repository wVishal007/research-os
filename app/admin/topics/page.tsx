"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { TopicRow, Paginated } from "@/lib/admin/types";
import { formatDate, truncate } from "@/lib/utils";
import { useAdminFetch } from "../hooks/useAdminFetch";
import { Pagination } from "../components/Pagination";
import { TableSkeleton } from "../components/AdminSkeleton";

const PAGE_SIZE = 15;

export default function AdminTopicsPage() {
  const [page, setPage] = useState(1);

  const { data, loading, error } = useAdminFetch<Paginated<TopicRow>>(
    `/api/admin/topics?page=${page}&pageSize=${PAGE_SIZE}`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          Topics
        </h2>
        <p className="text-sm text-muted-foreground">
          Most-researched queries, grouped from research runs.
        </p>
      </div>

      {error ? (
        <div className="flex items-center gap-2 text-red-400 text-sm rounded-lg border border-red-500/20 bg-red-500/5 p-4">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4">
                <TableSkeleton rows={6} cols={6} />
              </div>
            ) : !data || data.items.length === 0 ? (
              <p className="text-sm text-muted-foreground p-6">No topics yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Topic</th>
                      <th className="px-4 py-3 font-medium">Runs</th>
                      <th className="px-4 py-3 font-medium">Unique Users</th>
                      <th className="px-4 py-3 font-medium">Avg Confidence</th>
                      <th className="px-4 py-3 font-medium">Depth Split</th>
                      <th className="px-4 py-3 font-medium">Last Researched</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((topic) => (
                      <tr key={topic.query} className="border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="px-4 py-3 max-w-[240px]">
                          <p className="truncate font-medium capitalize" title={topic.query}>
                            {truncate(topic.query, 70)}
                          </p>
                        </td>
                        <td className="px-4 py-3">{topic.count}</td>
                        <td className="px-4 py-3">{topic.uniqueUsers}</td>
                        <td className="px-4 py-3">{topic.avgConfidence}%</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="info">{topic.depthCounts.basic}</Badge>
                            <Badge variant="warning">{topic.depthCounts.medium}</Badge>
                            <Badge variant="premium">{topic.depthCounts.deep}</Badge>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {topic.lastResearched ? formatDate(new Date(topic.lastResearched)) : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data ? (
              <div className="px-4">
                <Pagination
                  page={page}
                  totalPages={data.totalPages}
                  onPageChange={(p) => {
                    setPage(p);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>
            ) : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
