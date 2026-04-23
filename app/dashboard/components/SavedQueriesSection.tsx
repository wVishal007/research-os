"use client";

import { useState, useEffect } from "react";
import { FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SavedQuery {
  id: string;
  query: string;
  title: string;
  createdAt: string;
}

interface SavedQueriesSectionProps {
  onDelete?: (id: string) => Promise<void>;
}

export function SavedQueriesSection({ onDelete }: SavedQueriesSectionProps) {
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);

  useEffect(() => {
    fetch("/api/research/queries")
      .then(res => res.json())
      .then(data => { if (data.success) setSavedQueries(data.queries || []); })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: string) => {
    if (onDelete) {
      await onDelete(id);
    } else {
      try {
        await fetch(`/api/research/queries/${id}`, { method: "DELETE" });
        setSavedQueries(prev => prev.filter(q => q.id !== id));
      } catch (err) { console.error("Delete error:", err); }
    }
  };

  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-violet-500" />
          Saved Queries
        </CardTitle>
      </CardHeader>
      <CardContent>
        {savedQueries.length > 0 ? (
          <div className="space-y-2">
            {savedQueries.slice(0, 5).map((sq) => (
              <div key={sq.id} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{sq.title}</p>
                  <p className="text-xs text-muted-foreground">{new Date(sq.createdAt).toLocaleDateString()}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(sq.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">Your saved queries will appear here</p>
            <p className="text-xs mt-1">Complete a research to save it</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}