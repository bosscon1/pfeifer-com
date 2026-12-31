import { useEffect, useState } from "react";
import { BUILD_INFO } from "@/lib/build-info";
import { clearSiteAndBrowserCache } from "@/lib/clear-cache";

const LATEST_URL = "https://api.github.com/repos/bosscon1/pfeifer-com/commits/main";

type Latest = { sha: string; date: string; url: string };

async function fetchLatest(): Promise<Latest> {
  // GitHub allows 60 anonymous checks an hour; "no-cache" revalidates the answer each time.
  const res = await fetch(LATEST_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
  const body = await res.json();
  return { sha: body.sha, date: body.commit.committer.date, url: body.html_url };
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Latest GitHub push, and on the live site whether this page was built from it. */
export function VersionStatus({ live }: { live: boolean }) {
  const [latest, setLatest] = useState<Latest | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const check = () => {
      if (document.visibilityState !== "visible") return;
      fetchLatest().then(
        (next) => {
          if (!active) return;
          setLatest(next);
          setFailed(false);
        },
        () => active && setFailed(true),
      );
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  if (failed) return <span className="hidden truncate text-paper/60 sm:inline">Version check unavailable</span>;
  if (!latest) return <span className="hidden truncate text-paper/60 sm:inline">Checking version...</span>;

  const current = latest.sha.startsWith(BUILD_INFO.sha);

  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
      <a
        href={latest.url}
        target="_blank"
        rel="noreferrer"
        title="Latest GitHub push (opens on GitHub)"
        className="hidden truncate text-paper/70 no-underline hover:text-paper sm:inline"
      >
        <span className="hidden md:inline">Latest push </span>
        {shortDate(latest.date)}
      </a>
      {!live ? (
        <span className="hidden text-paper/60 sm:inline">· Preview copy</span>
      ) : current ? (
        <span className="font-semibold text-emerald-300">✓ Current</span>
      ) : (
        <button
          type="button"
          onClick={() => void clearSiteAndBrowserCache()}
          title="This page is older than the latest push. Publishing takes a few minutes. Click to reload."
          className="font-semibold text-amber-300 underline"
        >
          Outdated<span className="hidden sm:inline"> · Reload</span>
        </button>
      )}
    </span>
  );
}
