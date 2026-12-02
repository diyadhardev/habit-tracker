"use client";

import { useEffect, useId, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

export type ConfirmTone = "danger" | "warning" | "info";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Shared in-app confirm dialog (replaces browser confirm()).
 * Green + white styled; danger tone for destructive actions.
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "warning",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmBtnClass =
    tone === "danger"
      ? "bg-rose-600 text-white hover:bg-rose-700"
      : tone === "info"
        ? "bg-emerald-600 text-white hover:bg-emerald-700"
        : "bg-amber-500 text-white hover:bg-amber-600";

  const iconWrapClass =
    tone === "danger"
      ? "border-rose-200 bg-rose-50 text-rose-600"
      : tone === "info"
        ? "border-emerald-200 bg-emerald-50 text-emerald-600"
        : "border-amber-200 bg-amber-50 text-amber-600";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
    >
      <button
        type="button"
        aria-label="Dismiss dialog"
        className="absolute inset-0 bg-emerald-950/35 backdrop-blur-[2px]"
        onClick={onCancel}
      />

      <div className="pb-safe relative z-10 w-full max-w-md overflow-hidden rounded-t-2xl border border-emerald-200 bg-white shadow-2xl shadow-emerald-900/15 sm:rounded-2xl sm:pb-0">
        <div className="flex items-start justify-between gap-3 border-b border-emerald-100 px-5 py-4">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconWrapClass}`}
            >
              <AlertTriangle className="h-5 w-5" />
            </span>
            <div>
              <h2
                id={titleId}
                className="text-base font-bold text-emerald-950 sm:text-lg"
              >
                {title}
              </h2>
              <p
                id={descId}
                className="mt-1 text-sm leading-relaxed text-emerald-800/80"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-emerald-700/70 transition hover:bg-emerald-50 hover:text-emerald-950"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-emerald-200 bg-[#f6fcf8] px-4 py-2.5 text-sm font-semibold text-emerald-900 transition hover:bg-emerald-50"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm transition ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
