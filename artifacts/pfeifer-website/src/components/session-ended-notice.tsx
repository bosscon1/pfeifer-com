import { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import { SESSION_ENDED_EVENT } from "@/lib/php-bridge";

/** Shown when a staff request is refused because the sign-in has ended. */
export function SessionEndedNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(SESSION_ENDED_EVENT, show);
    return () => window.removeEventListener(SESSION_ENDED_EVENT, show);
  }, []);

  if (!open) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-4 bottom-4 z-[120] mx-auto flex max-w-md items-start gap-3 border-2 border-pfeifer bg-paper p-4 text-sm text-ink shadow-xl"
    >
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-pfeifer" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Your sign-in ended. Please sign in again.</p>
        <p className="mt-1 text-muted">Sign in opens in a new tab, so your work here stays put.</p>
        {/* A new tab keeps queued uploads and unsaved text in this one. */}
        <a
          href="/login/"
          target="_blank"
          rel="noopener"
          onClick={() => setOpen(false)}
          className="mt-3 inline-flex min-h-10 items-center bg-pfeifer px-4 font-bold text-paper no-underline"
        >
          Sign in
        </a>
      </div>
      <button type="button" aria-label="Dismiss" onClick={() => setOpen(false)} className="text-muted">
        <X className="size-4" />
      </button>
    </div>
  );
}
