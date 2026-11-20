import { NextResponse, type NextRequest } from "next/server";

import { LOCKED_ASSET_PREFIX, UNLOCK_COOKIE, isHidden, isUnlocked, lockedSlugFor } from "@/lib/locked";

// The passcode gate for the three locked case studies (lib/locked.ts).
//   - A locked study without a valid unlock cookie is answered with the gate
//     (/locked), under the same address. None of the study's HTML or RSC
//     payload is sent.
//   - Its files under /work/locked/ are a 404 without the cookie.
//   - The image optimizer never touches them (it fetches without cookies);
//     components serve them as they are (components/ui/site-image.tsx).
// Every answer for a locked path says noindex and must not be cached by
// anything shared: the same address shows the gate or the study by cookie.

const PRIVATE = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

function withHeaders(res: NextResponse) {
    for (const [k, v] of Object.entries(PRIVATE)) res.headers.set(k, v);
    return res;
}

const notFound = () => withHeaders(new NextResponse("Not found", { status: 404 }));

export async function proxy(request: NextRequest) {
    const { pathname, searchParams } = request.nextUrl;

    if (pathname === "/_next/image") {
        const src = searchParams.get("url") ?? "";
        return decodeURIComponent(src).startsWith(LOCKED_ASSET_PREFIX) ? notFound() : NextResponse.next();
    }

    const unlocked = await isUnlocked(request.cookies.get(UNLOCK_COOKIE)?.value);

    if (pathname.startsWith(LOCKED_ASSET_PREFIX)) {
        return unlocked ? withHeaders(NextResponse.next()) : notFound();
    }

    const slug = lockedSlugFor(pathname);
    if (!slug) return NextResponse.next();
    // Hidden for now, passcode or not: the site's plain 404, served from an
    // address with no page, so none of the study's scripts come with it.
    if (isHidden(slug)) return withHeaders(NextResponse.rewrite(new URL("/_hidden-study", request.url)));
    if (unlocked) return withHeaders(NextResponse.next());

    const gate = new URL("/locked", request.url);
    gate.searchParams.set("next", pathname);
    if (searchParams.get("wrong")) gate.searchParams.set("wrong", "1");
    if (searchParams.get("wait")) gate.searchParams.set("wait", "1");
    return withHeaders(NextResponse.rewrite(gate));
}

export const config = {
    matcher: ["/case-study/:path*", "/work/locked/:path*", "/_next/image"],
};
