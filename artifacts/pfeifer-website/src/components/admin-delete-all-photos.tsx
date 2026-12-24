import { useState } from "react";

export function AdminDeleteAllPhotos({
  label,
  names,
  disabled,
  onDelete,
}: {
  label: string;
  names: string[];
  disabled: boolean;
  onDelete: (name: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const confirmed = typed.trim().toLowerCase() === label.toLowerCase();

  async function deleteAll() {
    // Snapshot: `names` shrinks as each delete lands.
    const targets = [...names];
    let done = 0;
    setProgress({ done, total: targets.length });
    try {
      for (const name of targets) {
        await onDelete(name);
        done += 1;
        setProgress({ done, total: targets.length });
      }
      setResult(`Deleted ${done} photo${done === 1 ? "" : "s"} from ${label}.`);
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Could not delete a photo.";
      setError(`Stopped after ${done} of ${targets.length}. ${reason}`);
    } finally {
      setProgress(null);
      setOpen(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
      <button
        type="button"
        className="min-h-10 border border-danger px-3 font-sans text-xs font-bold uppercase tracking-wide text-danger hover:bg-danger hover:text-paper disabled:opacity-40"
        disabled={disabled || names.length === 0}
        onClick={() => {
          setTyped("");
          setResult("");
          setError("");
          setOpen(true);
        }}
      >
        Delete all photos ({names.length})
      </button>
      {result ? <p className="text-sm text-pfeifer">{result}</p> : null}
      {error ? <p className="text-sm text-danger">{error}</p> : null}

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-all-title"
          aria-busy={progress !== null}
        >
          <form
            className="w-full max-w-md border border-line bg-paper p-6 shadow-lg"
            onSubmit={(e) => {
              e.preventDefault();
              if (confirmed && !progress) void deleteAll();
            }}
          >
            <h2 id="delete-all-title" className="font-display text-2xl text-ink">
              {progress
                ? `Deleting ${label} photos`
                : `Delete all ${names.length} ${label} photos?`}
            </h2>
            {progress ? (
              <>
                <progress
                  className="mt-5 h-3 w-full accent-pfeifer"
                  value={progress.done}
                  max={progress.total}
                />
                <p className="mt-2 text-sm text-muted">
                  {progress.done} of {progress.total} deleted. Keep this page open.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm text-muted">
                  This permanently deletes every photo and thumbnail in this category. It cannot be
                  undone, so keep your original files. The hero video is not removed.
                </p>
                <label className="mt-4 block text-sm text-ink">
                  Type <strong>{label}</strong> to confirm
                  <input
                    autoFocus
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    className="mt-1 min-h-11 w-full border border-line bg-paper px-3"
                  />
                </label>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={!confirmed}
                    className="min-h-12 bg-danger px-5 font-sans text-sm font-bold uppercase tracking-wide text-paper disabled:opacity-40"
                  >
                    Delete all
                  </button>
                  <button
                    type="button"
                    className="min-h-12 border border-line px-5 font-sans text-sm font-bold uppercase tracking-wide hover:border-pfeifer"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      ) : null}
    </div>
  );
}
