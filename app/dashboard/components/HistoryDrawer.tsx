"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History, Clock, X } from "lucide-react";
import { HistoryList } from "./HistoryList";
import { SavedQueriesSection } from "./SavedQueriesSection";

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  history: any[];
  onLoadHistory: (item: any) => void;
  onDeleteQuery: (id: string) => Promise<void>;
}

export function HistoryDrawer({ open, onClose, history, onLoadHistory, onDeleteQuery }: HistoryDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const currentY = useRef(0);
  const isDragging = useRef(false);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    isDragging.current = true;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    currentY.current = e.touches[0].clientY;
    const diff = currentY.current - startY.current;
    if (diff > 0 && drawerRef.current) {
      drawerRef.current.style.transform = `translateY(${diff}px)`;
    }
  };

  const handleTouchEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const diff = currentY.current - startY.current;
    if (diff > 120 && drawerRef.current) {
      drawerRef.current.style.transform = "";
      onClose();
    } else if (drawerRef.current) {
      drawerRef.current.style.transform = "";
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={onClose}
          />
          <motion.div
            ref={drawerRef}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-50 md:hidden max-h-[80vh] rounded-t-2xl bg-background/95 backdrop-blur-2xl border-t border-white/10 shadow-2xl"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2" style={{ fontFamily: "var(--font-orbitron)" }}>
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-medium bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  History
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{history.length} items</span>
                <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="overflow-y-auto p-4 space-y-4 max-h-[calc(80vh-56px)]">
              <div className="neon-card rounded-xl p-3">
                <h4 className="text-xs font-medium text-muted-foreground mb-2" style={{ fontFamily: "var(--font-orbitron)" }}>Saved Queries</h4>
                <SavedQueriesSection onDelete={onDeleteQuery} />
              </div>
              <HistoryList history={history} onLoad={(item) => { onLoadHistory(item); onClose(); }} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
