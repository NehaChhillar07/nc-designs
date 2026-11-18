// Small guards for the site's POST routes (app/api/t, app/api/unlock).

/** Same origin only: browsers send Origin (or Referer) on form and beacon POSTs. */
export function sameOrigin(req: Request): boolean {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    const from = req.headers.get("origin") ?? req.headers.get("referer");
    if (!host || !from) return false;
    try {
        return new URL(from).host === host;
    } catch {
        return false;
    }
}

// Who is asking. On Vercel both headers are set by the platform, not the client.
const visitor = (req: Request) =>
    req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

/**
 * A per-visitor rate limit: true once a visitor has made more than `max`
 * requests in `windowMs`. It lives in this instance's memory, so it's best
 * effort; a Vercel Firewall rate-limit rule on the route is the stronger version.
 */
export function rateLimiter({ windowMs, max }: { windowMs: number; max: number }) {
    const hits = new Map<string, { n: number; start: number }>();
    return function limited(req: Request): boolean {
        const ip = visitor(req);
        const now = Date.now();
        const h = hits.get(ip);
        if (!h || now - h.start > windowMs) {
            hits.set(ip, { n: 1, start: now });
            // Keep the map small: drop stale entries now and then.
            if (hits.size > 5000) for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
            return false;
        }
        h.n += 1;
        return h.n > max;
    };
}

/**
 * Like rateLimiter, but only failures count: a visitor is blocked after `max`
 * failed attempts in `windowMs`, and a success costs nothing. For the
 * passcode, so guessing is slow while unlocking on a few devices never is.
 */
export function failureLimiter({ windowMs, max }: { windowMs: number; max: number }) {
    const fails = new Map<string, { n: number; start: number }>();
    const live = (req: Request) => {
        const f = fails.get(visitor(req));
        return f && Date.now() - f.start <= windowMs ? f : null;
    };
    return {
        blocked: (req: Request) => (live(req)?.n ?? 0) >= max,
        fail(req: Request) {
            const f = live(req);
            if (f) f.n += 1;
            else fails.set(visitor(req), { n: 1, start: Date.now() });
            if (fails.size > 5000) for (const [k, v] of fails) if (Date.now() - v.start > windowMs) fails.delete(k);
        },
    };
}
