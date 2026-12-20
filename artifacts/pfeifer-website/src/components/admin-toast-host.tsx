import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { ADMIN_TOAST_EVENT, type AdminToastPayload } from "@/lib/admin-toast";

const AUTO_DISMISS_MS = 4500;

export function AdminToastHost() {
  const [toasts, setToasts] = useState<AdminToastPayload[]>([]);

  useEffect(() => {
    const timers = new Map<string, number>();

    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<AdminToastPayload>).detail;
      if (!detail?.id || !detail.message) return;
      setToasts((prev) => [...prev.slice(-2), detail]);
      const timer = window.setTimeout(() => {
        timers.delete(detail.id);
        setToasts((prev) => prev.filter((t) => t.id !== detail.id));
      }, AUTO_DISMISS_MS);
      timers.set(detail.id, timer);
    };

    window.addEventListener(ADMIN_TOAST_EVENT, onToast);
    return () => {
      window.removeEventListener(ADMIN_TOAST_EVENT, onToast);
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-5 right-5 z-[110] flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-start gap-2.5 border border-emerald-300 bg-paper px-4 py-3 text-sm text-ink shadow-lg ring-1 ring-black/5"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
            aria-label="Dismiss notification"
            className="-mr-1 -mt-0.5 inline-flex size-6 shrink-0 items-center justify-center text-muted hover:text-ink"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
