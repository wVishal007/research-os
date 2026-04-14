"use client";

import * as React from "react";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning";
}

let toastCallbacks: ((toast: Toast) => void)[] = [];

export function toast(toast: Omit<Toast, "id">) {
  const id = Math.random().toString(36).substring(2, 9);
  toastCallbacks.forEach((cb) => cb({ ...toast, id }));
}

export function useToast() {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  React.useEffect(() => {
    const callback = (newToast: Toast) => {
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 5000);
    };
    toastCallbacks.push(callback);
    return () => {
      toastCallbacks = toastCallbacks.filter((cb) => cb !== callback);
    };
  }, []);

  return { toasts };
}