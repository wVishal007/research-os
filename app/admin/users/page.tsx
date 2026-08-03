"use client";

import { useState } from "react";
import { Search, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AdminUser, Paginated } from "@/lib/admin/types";
import { formatDate } from "@/lib/utils";
import { useAdminFetch } from "../hooks/useAdminFetch";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { Pagination } from "../components/Pagination";
import { TableSkeleton } from "../components/AdminSkeleton";

const PAGE_SIZE = 15;

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const { data, loading, error } = useAdminFetch<Paginated<AdminUser>>(
    `/api/admin/users?page=${page}&pageSize=${PAGE_SIZE}&search=${encodeURIComponent(debouncedSearch)}`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
          Users
        </h2>
        <p className="text-sm text-muted-foreground">All registered accounts.</p>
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
            placeholder="Search by name, email, or ID..."
            className="pl-9"
          />
        </div>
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
                <TableSkeleton rows={6} cols={5} />
              </div>
            ) : !data || data.items.length === 0 ? (
              <p className="text-sm text-muted-foreground p-6">No users found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Research Runs</th>
                      <th className="px-4 py-3 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((user) => (
                      <tr key={user.id} className="border-b border-border/50 last:border-0 hover:bg-muted/40 transition-colors">
                        <td className="px-4 py-3 font-medium whitespace-nowrap">
                          {user.name || "—"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{user.email || "—"}</td>
                        <td className="px-4 py-3">
                          {user.isVerified ? (
                            <Badge variant="success">Verified</Badge>
                          ) : (
                            <Badge variant="outline">Unverified</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3">{user.researchCount}</td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                          {user.createdAt ? formatDate(new Date(user.createdAt)) : "—"}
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

      <Button variant="ghost" size="sm" onClick={() => {
        setSearch("");
        setPage(1);
      }}>
        Reset filters
      </Button>
    </div>
  );
}
