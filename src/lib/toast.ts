"use client";

import { toast } from "sonner";

export interface ToastOptions {
  description?: string;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

/** Sonner toast API — replaces shadcn toast */
export const notify = {
  success: (message: string, options?: ToastOptions) =>
    toast.success(message, {
      description: options?.description,
      duration: options?.duration,
      action: options?.action,
    }),

  error: (message: string, options?: ToastOptions) =>
    toast.error(message, {
      description: options?.description,
      duration: options?.duration,
      action: options?.action,
    }),

  info: (message: string, options?: ToastOptions) =>
    toast.info(message, {
      description: options?.description,
      duration: options?.duration,
    }),

  warning: (message: string, options?: ToastOptions) =>
    toast.warning(message, {
      description: options?.description,
      duration: options?.duration,
    }),

  meeting: (message: string, options?: ToastOptions) =>
    toast(message, {
      description: options?.description,
      duration: options?.duration,
      className: "border-near/30 bg-near/5",
    }),

  promise: toast.promise,

  dismiss: toast.dismiss,
};

export { toast };
