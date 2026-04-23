"use client";

import { History, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResearchResult } from "@/lib/types/dashboard";
import { ToastContainer, toast } from "@/components/Toast";

interface HistoryItem {
  _id: string;
  query: string;
  createdAt: string;
  confidenceScore: number;
}

interface HistorySectionProps {
  history: HistoryItem[];
  onLoadResearch: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
}

export function HistorySection({ history, onLoadResearch, onDelete }: HistorySectionProps) {
  return (
    <Card className="glass-card border-white/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5 text-violet-500" />
          Research History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {history.length > 0 ? (
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item._id}
                className="p-3 bg-white/5 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
                onClick={() => onLoadResearch(item)}
              >
                <p className="font-medium text-sm">{item.query}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded ${item.confidenceScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {item.confidenceScore}% confidence
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No research history found</p>
            <p className="text-xs mt-1">Complete a research to see it here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface SavedQueriesProps {
  savedQueries: Array<{ id: string; query: string; title: string; createdAt: string }>;
  onDelete: (id: string) => void;
}

export function SavedQueriesSection({ savedQueries, onDelete }: SavedQueriesProps) {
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
              <div
                key={sq.id}
                className="flex items-center justify-between p-2 bg-white/5 rounded-lg"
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
                  onClick={() => onDelete(sq.id)}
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