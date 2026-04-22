"use client";

import { FileText, Trash2, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SavedQuery {
  id: string;
  query: string;
  title: string;
  createdAt: string;
}

interface SavedQueriesProps {
  queries: SavedQuery[];
  onLoad: (query: string) => void;
  onDelete: (id: string) => void;
  onSave: () => void;
  canSave: boolean;
}

export function SavedQueries({
  queries,
  onLoad,
  onDelete,
  onSave,
  canSave,
}: SavedQueriesProps) {
  return (
    <Card className="glass-card border-white/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Plus className="w-5 h-5 text-violet-500" />
            Saved Queries
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onSave}
            disabled={!canSave}
          >
            Save Current
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {queries.length > 0 ? (
          <div className="space-y-2">
            {queries.map((sq) => (
              <div
                key={sq.id}
                className="flex items-center justify-between p-2 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer"
                onClick={() => onLoad(sq.query)}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate">{sq.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(sq.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(sq.id);
                  }}
                >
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