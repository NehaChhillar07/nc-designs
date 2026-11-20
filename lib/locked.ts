// The case studies behind a passcode: the three from Infosec Ventures.
// proxy.ts serves them (and their files under /work/locked/) only to a
// visitor holding the unlock cookie; everyone else gets the gate at /locked.
// The passcode is CASE_STUDY_PASSCODE in Vercel's environment variables,
// never in this repo. Unset, the studies stay locked for everyone.
//
// `was` is the old address: next.config.ts redirects it here, so links
// shared before the move still work (and land on the gate).

export const LOCKED_STUDIES = [
    { slug: "security-platform", was: "human-firewall" },
    { slug: "microlearning", was: "flashcard-training" },
    { slug: "cybercrime-portal", was: "ecrime-hub" },
] as const;

export type LockedSlug = (typeof LOCKED_STUDIES)[number]["slug"];

// Off the site for now (Neha, 2026-11-20): these answer 404, even with the
// passcode, and every link and print to them is commented out in the data
// files (search "hidden for now"). To bring one back, drop it from this list
// and restore those lines.
export const HIDDEN_STUDIES: readonly LockedSlug[] = ["security-platform", "cybercrime-portal"];
export const isHidden = (slug: LockedSlug) => HIDDEN_STUDIES.includes(slug);

export const lockedPath = (slug: LockedSlug) => `/case-study/${slug}`;
export const LOCKED_PATHS: string[] = LOCKED_STUDIES.map((s) => lockedPath(s.slug));
// The locked studies that are on the site right now.
const OPEN_PATHS = LOCKED_STUDIES.filter((s) => !isHidden(s.slug)).map((s) => lockedPath(s.slug));
export const LOCKED_ASSET_PREFIX = "/work/locked/";

export const UNLOCK_COOKIE = "nc_cs";
export const UNLOCK_DAYS = 30;

/** The locked study a path belongs to, ignoring a trailing slash. */
export function lockedSlugFor(path: string): LockedSlug | null {
    const clean = path.replace(/\/+$/, "");
    return LOCKED_STUDIES.find((s) => lockedPath(s.slug) === clean)?.slug ?? null;
}

/** Where to send someone after unlocking: only ever one of the locked studies on the site. */
export function safeNext(next: unknown): string {
    const slug = typeof next === "string" ? lockedSlugFor(next) : null;
    return slug && !isHidden(slug) ? lockedPath(slug) : OPEN_PATHS[0];
}

// The cookie holds a signature of the passcode, never the passcode itself.
// Changing CASE_STUDY_PASSCODE changes the signature, which signs out everyone
// who unlocked with the old one. Web Crypto, so it runs in the proxy too.
export async function unlockToken(passcode: string): Promise<string> {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", enc.encode(passcode), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode("nc-designs · locked case studies · v1"));
    return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison of two equal-length hex strings. */
export function sameToken(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    return diff === 0;
}

/**
 * The passcode from the environment, trimmed: a space or line break pasted
 * into Vercel's field would otherwise make the right code fail. Unset or
 * blank is null, and everything stays locked.
 */
export function serverPasscode(): string | null {
    return process.env.CASE_STUDY_PASSCODE?.trim() || null;
}

/** True when the request's cookie carries a valid unlock signature. */
export async function isUnlocked(cookieValue: string | undefined): Promise<boolean> {
    const passcode = serverPasscode();
    if (!passcode || !cookieValue) return false;
    return sameToken(cookieValue, await unlockToken(passcode));
}
