"use client";

import { useEffect, useState } from "react";

type Place = { country: string; city: string; visitors: number };

type Stats = {
  since: string;
  visitors: number;
  totalMs: number;
  located?: number;
  places?: Place[];
  pages: { path: string; visitors: number; totalMs: number; avgMs: number; places?: Place[] }[];
  days: { day: string; visitors: number; totalMs: number }[];
};

function fmt(ms: number): string {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

// "IN" → "India", in the reader's language; the code if the browser can't say.
function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(undefined, { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

const placeLabel = (p: Place) => (p.city && p.city !== "unknown" ? `${p.city}, ${countryName(p.country)}` : countryName(p.country));

function pageName(path: string): string {
  if (path === "/") return "home";
  return path.replace(/^\//, "").replace(/\//g, " / ").replace(/-/g, " ");
}

export function StatsView() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The key comes from the link's #key=… (never sent to the server) or,
    // for old bookmarks, ?key=…. Either way it's moved into this tab's
    // session storage and wiped from the address bar, then sent to the API
    // in a header, so it never lands in history or request logs.
    const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("key");
    const fromQuery = new URLSearchParams(window.location.search).get("key");
    let key = fromHash ?? fromQuery;
    try {
      if (key) sessionStorage.setItem("stats-key", key);
      else key = sessionStorage.getItem("stats-key");
    } catch {}
    if (fromHash || fromQuery) window.history.replaceState(null, "", window.location.pathname);
    // A missing key goes through the same promise chain, so no state is set
    // synchronously inside the effect.
    (key
      ? fetch("/api/stats", { headers: { "x-stats-key": key }, cache: "no-store" })
      : Promise.reject(new Error("This page needs the access key in the link.")))
      .then((r) => {
        if (r.status === 401) throw new Error("That key is not right.");
        if (!r.ok) throw new Error("Could not load the numbers. Try a refresh.");
        return r.json();
      })
      .then((d: Stats) => setStats(d))
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main id="main-content" className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="text-[32px] font-semibold tracking-tight">how people read this site</h1>
        <p className="mt-2 text-[16px] text-muted-foreground">
          Who visited and how long they stayed on each page. Counting started 3 September 2026.
        </p>

        {loading && <p className="mt-12 text-muted-foreground">Loading...</p>}
        {error && <p className="mt-12 text-muted-foreground">{error}</p>}

        {stats && (
          <>
            <div className="mt-12 flex gap-12">
              <div>
                <div className="text-[56px] font-semibold leading-none">{stats.visitors}</div>
                <div className="mt-2 text-[16px] text-muted-foreground">visitors</div>
              </div>
              <div>
                <div className="text-[56px] font-semibold leading-none">{fmt(stats.totalMs)}</div>
                <div className="mt-2 text-[16px] text-muted-foreground">reading time, all pages</div>
              </div>
            </div>

            <h2 className="mt-16 text-[18px] font-semibold">time spent, by page</h2>
            {stats.pages.length === 0 ? (
              <p className="mt-4 text-muted-foreground">
                Nothing yet. Numbers appear once someone spends a moment on a page.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-[16px]">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-normal">page</th>
                      <th className="py-2 pr-4 text-right font-normal whitespace-nowrap">visitors</th>
                      <th className="py-2 pr-4 text-right font-normal whitespace-nowrap">total time</th>
                      <th className="py-2 pr-4 text-right font-normal whitespace-nowrap">avg per visitor</th>
                      <th className="py-2 font-normal">top places</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.pages.map((p) => (
                      <tr key={p.path} className="border-b border-border/50">
                        <td className="py-3 pr-4">{pageName(p.path)}</td>
                        <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">{p.visitors}</td>
                        <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">{fmt(p.totalMs)}</td>
                        <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">{fmt(p.avgMs)}</td>
                        <td className="py-3 text-[14px] text-muted-foreground">
                          {(p.places ?? []).map((pl) => `${placeLabel(pl)} (${pl.visitors})`).join(" · ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h2 className="mt-16 text-[18px] font-semibold">where from</h2>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Town and country of each visitor&apos;s connection, as Vercel sees it: a broadband or
              mobile network&apos;s location, not a home address, and a VPN shows the VPN&apos;s.
              Counted from 20 November 2026, so {stats.located ?? 0} of {stats.visitors} visitors
              have one. Your own visits count too.
            </p>
            {(stats.places ?? []).length === 0 ? (
              <p className="mt-4 text-muted-foreground">Nothing yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-[16px]">
                  <thead>
                    <tr className="border-b border-border text-left text-muted-foreground">
                      <th className="py-2 pr-4 font-normal">place</th>
                      <th className="py-2 text-right font-normal whitespace-nowrap">visitors</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(stats.places ?? []).map((pl) => (
                      <tr key={`${pl.country}-${pl.city}`} className="border-b border-border/50">
                        <td className="py-3 pr-4">{placeLabel(pl)}</td>
                        <td className="py-3 text-right tabular-nums whitespace-nowrap">{pl.visitors}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {stats.days.length > 0 && (
              <>
                <h2 className="mt-16 text-[18px] font-semibold">by day</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-[16px]">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="py-2 pr-4 font-normal">day</th>
                        <th className="py-2 pr-4 text-right font-normal whitespace-nowrap">visitors</th>
                        <th className="py-2 text-right font-normal whitespace-nowrap">total time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.days.map((d) => (
                        <tr key={d.day} className="border-b border-border/50">
                          <td className="py-3 pr-4 tabular-nums">{d.day}</td>
                          <td className="py-3 pr-4 text-right tabular-nums whitespace-nowrap">{d.visitors}</td>
                          <td className="py-3 text-right tabular-nums whitespace-nowrap">{fmt(d.totalMs)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            <p className="mt-16 text-[14px] text-muted-foreground">
              A visitor here is one browser session. Time only counts while the tab is open and
              visible. Page view counts and referrers live in the Vercel dashboard under Analytics.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
