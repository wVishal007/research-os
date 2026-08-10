"use client";

import { useState, useEffect, memo } from "react";
import { FileText, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog";

interface SavedQuery {
  id: string;
  query: string;
  title: string;
  createdAt: string;
}

interface SavedQueriesSectionProps {
  onDelete?: (id: string) => Promise<void>;
}

export const SavedQueriesSection = memo(function SavedQueriesSection({ onDelete }: SavedQueriesSectionProps) {
  const [savedQueries, setSavedQueries] = useState<SavedQuery[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<SavedQuery | null>(null);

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
    setDeleteTarget(null);
  };

  return (
    <div className="neon-card rounded-xl p-4">
      <div className="flex items-center gap-2 text-sm mb-3" style={{ fontFamily: "var(--font-orbitron)" }}>
        <FileText className="w-4 h-4 text-cyan-400" />
        <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-semibold">
          Saved Queries
        </span>
      </div>
      {savedQueries.length > 0 ? (
        <div className="space-y-2 max-h-48 overflow-auto pr-1">
          {savedQueries.slice(0, 5).map((sq) => (
            <div key={sq.id} className="flex items-center justify-between p-2.5 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200 group">
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate group-hover:text-cyan-300 transition-colors">{sq.title}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">{new Date(sq.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(sq)}
                className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Saved queries appear here</p>
        </div>
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Query</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete &quot;{deleteTarget?.title}&quot;?
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteTarget && handleDelete(deleteTarget.id)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});
SavedQueriesSection.displayName = "SavedQueriesSection";
