import { BUILD_INFO, formatBuildDate } from "@/lib/build-info";

export type ErrorLogSource = "window-error" | "unhandled-rejection" | "console-error" | "manual";

export type ClientErrorEntry = {
  id: string;
  timestamp: string;
  source: ErrorLogSource;
  message: string;
  detail?: string;
  url: string;
  gitSha: string;
};

const STORAGE_KEY = "pfeifer:error-log:v1";
const MAX_ENTRIES = 100;
const ERROR_LOG_UPDATED_EVENT = "pfeifer:error-log-updated";

let installed = false;

function safeStringify(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.message || value.name || "Error";
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

export function getClientErrorLog(): ClientErrorEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClientErrorEntry[]) : [];
  } catch {
    return [];
  }
}

function saveClientErrorLog(entries: ClientErrorEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
    window.dispatchEvent(new CustomEvent(ERROR_LOG_UPDATED_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearClientErrorLog(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(ERROR_LOG_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function recordClientError(input: {
  source: ErrorLogSource;
  message: string;
  detail?: string;
}): void {
  if (typeof window === "undefined") return;
  const message = input.message.trim().slice(0, 1000);
  if (!message) return;

  const entry: ClientErrorEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    source: input.source,
    message,
    detail: input.detail ? input.detail.trim().slice(0, 4000) : undefined,
    url: `${window.location.pathname}${window.location.search}${window.location.hash}`,
    gitSha: BUILD_INFO.sha,
  };

  const existing = getClientErrorLog();
  // Deduplicate identical consecutive errors within 3 seconds
  const head = existing[0];
  if (
    head &&
    head.message === entry.message &&
    head.url === entry.url &&
    Math.abs(Date.parse(entry.timestamp) - Date.parse(head.timestamp)) < 3000
  ) {
    return;
  }

  saveClientErrorLog([entry, ...existing]);
}

export function subscribeClientErrorLog(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => onChange();
  window.addEventListener(ERROR_LOG_UPDATED_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(ERROR_LOG_UPDATED_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function installErrorLogListeners(): () => void {
  if (typeof window === "undefined" || installed) return () => {};
  installed = true;

  const onError = (event: ErrorEvent) => {
    const location = event.filename
      ? `${event.filename}:${event.lineno || 0}:${event.colno || 0}`
      : undefined;
    const stack = event.error instanceof Error ? event.error.stack : undefined;
    recordClientError({
      source: "window-error",
      message: event.message || (event.error instanceof Error ? event.error.message : "Uncaught error"),
      detail: [location, stack].filter(Boolean).join("\n"),
    });
  };

  const onUnhandledRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const message =
      reason instanceof Error
        ? reason.message || reason.name
        : safeStringify(reason) || "Unhandled promise rejection";
    const detail = reason instanceof Error ? reason.stack : undefined;
    recordClientError({
      source: "unhandled-rejection",
      message,
      detail,
    });
  };

  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    try {
      const text = args.map(safeStringify).join(" ");
      const stack = args.find((a) => a instanceof Error)?.stack;
      recordClientError({
        source: "console-error",
        message: text || "console.error",
        detail: stack,
      });
    } catch {
      // Never let logging interfere with console.error
    }
    originalConsoleError(...args);
  };

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onUnhandledRejection);

  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onUnhandledRejection);
    console.error = originalConsoleError;
    installed = false;
  };
}

export function formatErrorReport(options: {
  clientErrors: ClientErrorEntry[];
  phpLines?: string[];
  phpSource?: string | null;
}): string {
  const lines: string[] = [
    "Pfeifer Building Company — Error Report",
    `Generated: ${new Date().toISOString()}`,
    `Git version: ${BUILD_INFO.sha} (${formatBuildDate(BUILD_INFO.commitDate)})`,
  ];

  if (typeof window !== "undefined") {
    lines.push(`Page: ${window.location.href}`);
    lines.push(`Browser: ${window.navigator.userAgent}`);
  }

  lines.push("");
  lines.push(`=== Browser Errors (${options.clientErrors.length}) ===`);
  if (options.clientErrors.length === 0) {
    lines.push("(none recorded)");
  } else {
    for (const err of options.clientErrors) {
      lines.push(`[${err.timestamp}] (${err.source}) ${err.url}`);
      lines.push(`  ${err.message}`);
      if (err.detail) {
        for (const d of err.detail.split("\n").slice(0, 8)) {
          lines.push(`    ${d}`);
        }
      }
    }
  }

  if (options.phpLines && options.phpLines.length > 0) {
    lines.push("");
    lines.push(
      `=== PHP Server Log (${options.phpLines.length} lines${options.phpSource ? ` — ${options.phpSource}` : ""}) ===`,
    );
    lines.push(...options.phpLines);
  }

  return lines.join("\n");
}
