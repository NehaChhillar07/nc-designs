import { NextResponse, type NextRequest } from "next/server";

import { UNLOCK_COOKIE, UNLOCK_DAYS, safeNext, sameToken, serverPasscode, unlockToken } from "@/lib/locked";
import { failureLimiter, sameOrigin } from "@/lib/request-guards";

// The gate's form posts here (a plain HTML form, so it works without JS).
// Right passcode: a cookie holding its signature (lib/locked.ts), then back
// to the study. Wrong: back to the study's gate with ?wrong=1. Ten wrong tries
// from one visitor in ten minutes: ?wait=1 until the window passes (right
// tries cost nothing). The passcode itself is never stored or logged.

const tries = failureLimiter({ windowMs: 10 * 60_000, max: 10 });

const back = (req: NextRequest, path: string, flag?: "wrong" | "wait") => {
    const url = new URL(path, req.url);
    if (flag) url.searchParams.set(flag, "1");
    // 303: the browser follows with a GET, so a reload never re-posts the code.
    const res = NextResponse.redirect(url, 303);
    res.headers.set("Cache-Control", "no-store");
    return res;
};

export async function POST(req: NextRequest) {
    if (!sameOrigin(req)) return new Response(null, { status: 403 });

    let next = safeNext(null);
    let given = "";
    try {
        const form = await req.formData();
        next = safeNext(form.get("next"));
        const code = form.get("passcode");
        given = typeof code === "string" ? code.trim().slice(0, 200) : "";
    } catch {
        return back(req, next, "wrong");
    }

    if (tries.blocked(req)) return back(req, next, "wait");

    const passcode = serverPasscode();
    const wrong = () => {
        tries.fail(req);
        return back(req, next, "wrong");
    };
    if (!passcode || !given) return wrong();

    const [want, got] = await Promise.all([unlockToken(passcode), unlockToken(given)]);
    if (!sameToken(want, got)) return wrong();

    const res = back(req, next);
    res.cookies.set(UNLOCK_COOKIE, want, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: UNLOCK_DAYS * 24 * 60 * 60,
    });
    return res;
}
