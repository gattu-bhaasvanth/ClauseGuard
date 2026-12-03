"use client";

import { useState, useEffect } from "react";

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type?: "success" | "info" | "warning" | "error";
  duration?: number;
}

type ToastListener = (toasts: ToastItem[]) => void;

let toastsState: ToastItem[] = [];
const listeners = new Set<ToastListener>();

function notify() {
  listeners.forEach((listener) => listener([...toastsState]));
}

export function showToast(toast: Omit<ToastItem, "id">) {
  const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const newToast: ToastItem = {
    ...toast,
    id,
    duration: toast.duration ?? 3500,
  };

  toastsState = [newToast, ...toastsState].slice(0, 5);
  notify();

  if (newToast.duration && newToast.duration > 0) {
    setTimeout(() => {
      dismissToast(id);
    }, newToast.duration);
  }

  return id;
}

export function dismissToast(id: string) {
  toastsState = toastsState.filter((t) => t.id !== id);
  notify();
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>(toastsState);

  useEffect(() => {
    const listener: ToastListener = (updated) => setToasts(updated);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    toasts,
    showToast,
    dismissToast,
  };
}
