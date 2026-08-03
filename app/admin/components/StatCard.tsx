"use client";

import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  accent?: string;
}

export function StatCard({ icon: Icon, label, value, sub, accent = "text-violet-500" }: StatCardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-bold mt-1 truncate">{value}</p>
          {sub ? <p className="text-xs text-muted-foreground mt-1">{sub}</p> : null}
        </div>
        <div className={`p-2.5 rounded-full bg-violet-500/10 shrink-0 ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}
