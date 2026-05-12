"use client";

import * as React from "react";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning";
}

type Action =
  | { type: "ADD_TOAST"; toast: Toast }
  | { type: "DISMISS_TOAST"; id: string };

function toastReducer(state: Toast[], action: Action): Toast[] {
  switch (action.type) {
    case "ADD_TOAST":
      return [...state, action.toast];
    case "DISMISS_TOAST":
      return state.filter((t) => t.id !== action.id);
    default:
      return state;
  }
}

let dispatch: React.Dispatch<Action> | null = null;

export function toast(toast: Omit<Toast, "id">) {
  const id = Math.random().toString(36).substring(2, 9);
  if (dispatch) {
    dispatch({ type: "ADD_TOAST", toast: { ...toast, id } });
  }
  if (typeof window !== "undefined") {
    setTimeout(() => {
      if (dispatch) {
        dispatch({ type: "DISMISS_TOAST", id });
      }
    }, 5000);
  }
}

export function useToast() {
  const [toasts, reactDispatch] = React.useReducer(toastReducer, []);

  React.useEffect(() => {
    dispatch = reactDispatch;
    return () => {
      dispatch = null;
    };
  }, [reactDispatch]);

  const dismissToast = React.useCallback((id: string) => {
    reactDispatch({ type: "DISMISS_TOAST", id });
  }, []);

  return { toasts, dismissToast };
}
