"use client";

import { useState } from "react";
import { Search, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminResearchRow, Paginated } from "@/lib/admin/types";
import { formatDate, truncate } from "@/lib/utils";
import { useAdminFetch } from "../hooks/useAdminFetch";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { Pagination } from "../components/Pagination";
import { TableSkeleton } from "../components/AdminSkeleton";

const PAGE_SIZE = 15;

const DEPTH_BADGES: Record<string, { variant: "info" | "warning" | "premium"; label: string }> = {
  basic: { variant: "info", label: "Basic" },
  medium: { variant: "warning", label: "Medium" },
  deep: { variant: "premium", label: "Deep" },
};

export default function AdminResearchPage() {
  const [search, setSearch] = useState("");
  const [depth, setDepth] = useState<string>("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
    search: debouncedSearch,
  });
  if (depth !== "all") query.set("depth", depth);

  const { data, loading, error } = useAdminFetch<Paginated<AdminResearchRow>>(
    `/api/admin/research?${query.toString()}`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          Research
        </h2>
        <p className="text-sm text-muted-foreground">Every research run across the platform.</p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by query or user..."
            className="pl-9"
          />
        </div>
        <Select
          value={depth}
          onValueChange={(value) => {
            setDepth(value);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All depths</SelectItem>
            <SelectItem value="basic">Basic</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="deep">Deep</SelectItem>
          </SelectContent>
        </Select>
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
              <p className="text-sm text-muted-foreground p-6">No research runs found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Query</th>
                      <th className="px-4 py-3 font-medium">User</th>
                      <th className="px-4 py-3 font-medium">Depth</th>
                      <th className="px-4 py-3 font-medium">Published</th>
                      <th className="px-4 py-3 font-medium">Confidence</th>
                      <th className="px-4 py-3 font-medium">Sources</th>
                      <th className="px-4 py-3 font-medium">Time</th>
                      <th className="px-4 py-3 font-medium">Run At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((row) => {
                      const depthBadge = DEPTH_BADGES[row.depth] ?? DEPTH_BADGES.basic;
                      return (
                        <tr key={row.id} className="border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors">
                          <td className="px-4 py-3 max-w-[220px]">
                            <p className="truncate font-medium" title={row.query}>
                              {truncate(row.query, 60)}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                            {row.userName || row.userEmail || "Guest"}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={depthBadge.variant}>{depthBadge.label}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={row.published ? "success" : "warning"}>
                              {row.published ? "Published" : "Draft"}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">{row.confidenceScore}%</td>
                          <td className="px-4 py-3">{row.sourceCount}</td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {row.executionTime ? `${row.executionTime}s` : "—"}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                            {row.createdAt ? formatDate(new Date(row.createdAt)) : "—"}
                          </td>
                        </tr>
                      );
                    })}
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
