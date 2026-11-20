// The passcode lock on the three Infosec studies (lib/locked.ts, proxy.ts),
// and the leak scan: no public page, payload or script names them.
//   CS_PASSCODE=<the server's passcode> node scripts/site-check/interact-lock.mjs
// Run against a production build (V2_URL), with CASE_STUDY_PASSCODE set on
// the server to the same value.

import puppeteer from "puppeteer";

import { BASE, VERCEL_ONLY, reporter, wait } from "./lib.mjs";

const r = reporter();
const PASS = process.env.CS_PASSCODE;
if (!PASS) {
    console.error("set CS_PASSCODE to the server's CASE_STUDY_PASSCODE");
    process.exit(2);
}

const LOCKED = [
    // hidden: off the site for now (HIDDEN_STUDIES in lib/locked.ts), a 404 even with the passcode.
    { path: "/case-study/security-platform", was: "/case-study/human-firewall", marker: "Human Firewall", hidden: true },
    { path: "/case-study/microlearning", was: "/case-study/flashcard-training", marker: "Flashcard" },
    { path: "/case-study/cybercrime-portal", was: "/case-study/ecrime-hub", marker: "eCrime", hidden: true },
];
const OPEN = LOCKED.filter((s) => !s.hidden);
const STUDY = OPEN[0];
const PUBLIC = ["/", "/resume", "/work-with-me", "/case-study/unsaid", "/case-study/airtel-travel-mode", "/writing/first-designer", "/writing/where-is-the-deliverability", "/nope"];
// Words that would name the work. Case-insensitive, anywhere in what a
// visitor without the passcode can download.
const BANNED = ["human firewall", "humanfirewall", "flashcard builder", "flashcard training", "ecrime", "dubai police", "emirates 24", "vcro", "1st-case study", "2nd-case study", "human risk index"];
const found = (text) => BANNED.filter((w) => text.toLowerCase().includes(w));

const unlockPost = (body, ip = "198.51.100.7") =>
    fetch(`${BASE}/api/unlock`, {
        method: "POST",
        redirect: "manual",
        // A made-up visitor address, so the rate-limit check below never blocks the suite's own unlocks.
        headers: { origin: BASE, "content-type": "application/x-www-form-urlencoded", "x-real-ip": ip },
        body: new URLSearchParams(body),
    });

// 1. Without the passcode: the gate, under the study's address.
for (const s of LOCKED) {
    const res = await fetch(BASE + s.path, { redirect: "manual" });
    const html = await res.text();
    if (s.hidden) {
        r.ok(`${s.path}: hidden, a 404`, res.status === 404, `status ${res.status}`);
        r.ok(`${s.path}: its 404 names nothing`, found(html).length === 0, found(html).join(", "));
        const old = await fetch(BASE + s.was, { redirect: "manual" });
        r.ok(`${s.was}: still moves to ${s.path}`, old.status === 308 && old.headers.get("location")?.endsWith(s.path));
        continue;
    }
    r.ok(`${s.path}: answers with the gate, not the study`, res.status === 200 && html.includes('name="passcode"') && !html.includes(s.marker), `status ${res.status}`);
    r.ok(`${s.path}: names nothing`, found(html).length === 0, found(html).join(", "));
    r.ok(`${s.path}: noindex, header and meta`, /noindex/.test(res.headers.get("x-robots-tag") ?? "") && /<meta name="robots" content="noindex/.test(html));
    r.ok(`${s.path}: never cached by a shared cache`, /private/.test(res.headers.get("cache-control") ?? ""), res.headers.get("cache-control"));
    const old = await fetch(BASE + s.was, { redirect: "manual" });
    r.ok(`${s.was}: moves permanently to ${s.path}`, old.status === 308 && old.headers.get("location")?.endsWith(s.path), `${old.status} → ${old.headers.get("location")}`);
}

// 2. Their files: a 404 without the passcode, and never through the optimizer.
const asset = "/work/locked/flashcard/hf-cards.png";
r.ok("a locked file is a 404 without the passcode", (await fetch(BASE + asset)).status === 404);
r.ok("the image optimizer refuses locked files", (await fetch(`${BASE}/_next/image?url=${encodeURIComponent(asset)}&w=640&q=75`)).status === 404);
r.ok("a public file still loads", (await fetch(`${BASE}/work/unsaid/home-dark.png`)).status === 200);

// 3. The passcode.
const wrong = await unlockPost({ passcode: "not-the-passcode", next: STUDY.path });
r.ok("a wrong passcode goes back to the gate with a message", wrong.status === 303 && wrong.headers.get("location")?.includes(`${STUDY.path}?wrong=1`) && !(wrong.headers.get("set-cookie") ?? "").includes("nc_cs"), wrong.headers.get("location"));
const evil = await unlockPost({ passcode: PASS, next: "https://evil.example/" });
r.ok("a foreign 'next' never leaves the site", evil.status === 303 && new URL(evil.headers.get("location"), BASE).origin === new URL(BASE).origin, evil.headers.get("location"));
const right = await unlockPost({ passcode: PASS, next: STUDY.path });
const toHidden = await unlockPost({ passcode: PASS, next: LOCKED[0].path });
r.ok("unlocking never sends anyone to a hidden study", toHidden.headers.get("location")?.endsWith(STUDY.path), toHidden.headers.get("location"));
const set = right.headers.get("set-cookie") ?? "";
r.ok("the right passcode sets an httpOnly cookie and returns to the study", right.status === 303 && right.headers.get("location")?.endsWith(STUDY.path) && /nc_cs=/.test(set) && /httponly/i.test(set), set.slice(0, 80));
r.ok("the cookie holds a signature, not the passcode", !set.includes(PASS));
const foreign = await fetch(`${BASE}/api/unlock`, { method: "POST", redirect: "manual", headers: { origin: "https://evil.example", "content-type": "application/x-www-form-urlencoded" }, body: "passcode=x" });
r.ok("a post from another site is refused", foreign.status === 403);
const ip = `203.0.113.${Math.floor(Math.random() * 200) + 20}`;
for (let i = 0; i < 10; i++) await unlockPost({ passcode: `guess-${i}`, next: LOCKED[0].path }, ip);
const eleventh = await unlockPost({ passcode: PASS, next: LOCKED[0].path }, ip);
r.ok("after 10 wrong tries, even the right passcode waits", eleventh.headers.get("location")?.includes("wait=1"), eleventh.headers.get("location"));
r.ok("a made-up cookie doesn't open anything", !(await (await fetch(BASE + STUDY.path, { headers: { cookie: "nc_cs=0000" } })).text()).includes(STUDY.marker));

// 4. In a browser: the gate's form, then every study open with its files.
const browser = await puppeteer.launch({ headless: true });
{
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(BASE + STUDY.path, { waitUntil: "networkidle0", timeout: 120000 });
    await page.type("#passcode", "still-wrong");
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click("form button[type=submit]")]);
    r.ok("browser: a wrong passcode shows the message, the address stays the study's", new URL(page.url()).pathname === STUDY.path && !!(await page.$("[role=alert]")));
    await page.close();
}
{
    const page = await browser.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && !VERCEL_ONLY(m) && errors.push(m.text().slice(0, 160)));
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(BASE + STUDY.path, { waitUntil: "networkidle0", timeout: 120000 });
    await page.type("#passcode", PASS);
    await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click("form button[type=submit]")]);
    r.ok("browser: the right passcode opens the study in place", new URL(page.url()).pathname === STUDY.path && (await page.content()).includes(STUDY.marker));
    // Hidden studies, in a tab of their own (same cookie), so their expected 404s aren't counted as errors.
    const other = await browser.newPage();
    for (const s of LOCKED.filter((s) => s.hidden)) {
        const res = await other.goto(BASE + s.path, { waitUntil: "networkidle0", timeout: 120000 });
        r.ok(`${s.path} with the passcode: still a 404, names nothing`, res.status() === 404 && found(await other.content()).length === 0);
    }
    await other.close();
    for (const s of OPEN) {
        await page.goto(BASE + s.path, { waitUntil: "networkidle0", timeout: 120000 });
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 600) {
            await page.evaluate((y) => scrollTo(0, y), y);
            await wait(120);
        }
        await wait(800);
        const broken = await page.evaluate(() => [...document.images].filter((i) => i.currentSrc.includes("/work/") && i.complete && i.naturalWidth === 0).map((i) => i.currentSrc.split("/").pop()));
        const optimized = await page.evaluate(() => [...document.images].filter((i) => i.currentSrc.includes("/_next/image") && decodeURIComponent(i.currentSrc).includes("/work/locked/")).length);
        r.ok(`${s.path} unlocked: the study, every image loaded`, (await page.content()).includes(s.marker) && broken.length === 0, broken.join(", "));
        r.ok(`${s.path} unlocked: its images skip the optimizer`, optimized === 0, `${optimized} through /_next/image`);
    }
    const playing = await page.evaluate(async () => {
        const v = document.querySelector("video");
        if (!v) return "none";
        v.scrollIntoView({ block: "center" });
        await new Promise((res) => setTimeout(res, 2500));
        return v.readyState >= 2 ? "ok" : `readyState ${v.readyState}`;
    });
    r.ok("unlocked: a locked video loads", playing === "ok" || playing === "none", playing);
    r.ok("unlocked: no console errors", errors.length === 0, errors.join(" | "));
    await page.close();
}

// 5. The leak scan: every public page, without the passcode, at both widths:
// its HTML, its RSC payloads and every script it loads. A fresh browser
// context each time, so no unlock cookie from above leaks in.
for (const w of [1440, 390]) {
    for (const path of [...PUBLIC, ...LOCKED.map((s) => s.path)]) {
        const ctx = await browser.createBrowserContext();
        const page = await ctx.newPage();
        await page.evaluateOnNewDocument(() => {
            try {
                sessionStorage.setItem("v2-greeted", "1");
            } catch {}
        });
        await page.setViewport({ width: w, height: 900, isMobile: w < 768, hasTouch: w < 768 });
        const bodies = [];
        page.on("response", async (res) => {
            const type = res.headers()["content-type"] ?? "";
            if (!/javascript|text\/x-component|text\/html|json/.test(type)) return;
            try {
                bodies.push({ url: res.url(), text: await res.text() });
            } catch {}
        });
        await page.goto(BASE + path, { waitUntil: "networkidle0", timeout: 120000 });
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 700) {
            await page.evaluate((y) => scrollTo(0, y), y);
            await wait(100);
        }
        // Hover every link so prefetches (RSC payloads) happen too.
        for (const a of (await page.$$("a[href^='/']")).slice(0, 40)) await a.hover().catch(() => {});
        await wait(1200);
        const leaks = bodies.flatMap((b) => found(b.text).map((word) => `${word} in ${b.url.replace(BASE, "")}`));
        r.ok(`${w} ${path}: nothing names the locked work`, leaks.length === 0, [...new Set(leaks)].slice(0, 4).join(" | "));
        if (path !== "/resume") {
            const text = await page.evaluate(() => document.body.innerText.toLowerCase());
            r.ok(`${w} ${path}: no employer name on the page`, !text.includes("infosec"));
        }
        await ctx.close();
    }
}
await browser.close();

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
r.ok("the sitemap lists none of the locked studies", !LOCKED.some((s) => sitemap.includes(s.path) || sitemap.includes(s.was)));
r.done();
