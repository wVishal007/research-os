"use client";

import { toast, Toast } from "@/lib/toast";
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from "lucide-react";
import { useToast } from "@/lib/toast";

function ToastItem({ t }: { t: Toast }) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-red-500" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
    default: <Info className="w-5 h-5 text-blue-500" />,
  };

  const bgColors = {
    success: "bg-green-500/10 border-green-500/20",
    error: "bg-red-500/10 border-red-500/20",
    warning: "bg-yellow-500/10 border-yellow-500/20",
    default: "bg-blue-500/10 border-blue-500/20",
  };

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-lg border ${bgColors[t.variant || "default"]} shadow-lg animate-in slide-in-from-right`}
    >
      {icons[t.variant || "default"]}
      <div className="flex-1">
        <p className="font-medium text-sm">{t.title}</p>
        {t.description && (
          <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
        )}
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 w-96">
      {toasts.map((t) => (
        <ToastItem key={t.id} t={t} />
      ))}
    </div>
  );
}

export { toast };