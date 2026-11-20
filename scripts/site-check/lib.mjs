// Shared helpers for the v2 case-study checks (puppeteer, a dev server on
// V2_URL, default http://localhost:3000). Run from the repo root:
//   node scripts/site-check/layout.mjs cybercrime-portal
// Every check prints PASS / FAIL lines and exits non-zero on a FAIL.

import puppeteer from "puppeteer";

export const BASE = process.env.V2_URL ?? "http://localhost:3000";
export const urlFor = (slug) => `${BASE}/case-study/${slug}`;
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Vercel Analytics loads /_vercel/insights/script.js, which only exists on
// Vercel. Against a local production server it 404s; that isn't a site error.
export const VERCEL_ONLY = (m) => /_vercel\/insights/.test(m.text() + " " + (m.location()?.url ?? ""));

export async function launch(args = []) {
    return puppeteer.launch({ headless: true, args });
}

// The Infosec studies are behind a passcode (lib/locked.ts). With CS_PASSCODE
// set to the same passcode the server has, the checks unlock first, the way a
// visitor would: post the gate's form and keep the cookie it sets.
let unlockCookie = null;
export async function unlock() {
    if (unlockCookie || !process.env.CS_PASSCODE) return unlockCookie;
    const res = await fetch(`${BASE}/api/unlock`, {
        method: "POST",
        redirect: "manual",
        headers: { origin: BASE, "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ passcode: process.env.CS_PASSCODE, next: "/case-study/security-platform" }),
    });
    const set = res.headers.get("set-cookie") ?? "";
    const m = set.match(/nc_cs=([^;]+)/);
    if (!m) throw new Error(`unlock failed (${res.status}): is CS_PASSCODE the server's passcode?`);
    unlockCookie = { name: "nc_cs", value: m[1], url: BASE };
    return unlockCookie;
}

// Opens a study at a width, collecting console errors.
export async function open(browser, slug, w = 1440, opts = {}) {
    const page = await browser.newPage();
    const cookie = await unlock();
    if (cookie) await page.setCookie(cookie);
    const errors = [];
    page.on("console", (m) => m.type() === "error" && !VERCEL_ONLY(m) && errors.push(m.text().slice(0, 200)));
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message.slice(0, 200)));
    await page.setViewport({ width: w, height: 900, isMobile: w < 768, hasTouch: w < 768 });
    if (opts.reduce) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.goto(urlFor(slug), { waitUntil: "networkidle0", timeout: 120000 });
    return { page, errors };
}

// Scrolls the whole page so every in-view moment plays.
export async function scrollThrough(page, step = 500, pause = 140) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += step) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await wait(pause);
    }
}

export function reporter() {
    const lines = [];
    let failed = 0;
    return {
        ok(name, pass, extra = "") {
            if (!pass) failed++;
            lines.push(`${pass ? "PASS" : "FAIL"}  ${name}${extra ? "  · " + extra : ""}`);
        },
        done() {
            console.log(lines.join("\n"));
            process.exitCode = failed ? 1 : 0;
        },
    };
}

export function argSlug() {
    const slug = process.argv[2];
    if (!slug) {
        console.error("usage: node <script> <slug> [...]");
        process.exit(2);
    }
    return slug;
}
