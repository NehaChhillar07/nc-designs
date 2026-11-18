import type { Metadata } from "next";
import Link from "next/link";

import { GRID } from "@/components/home-v2/grid";
import { SpecGap } from "@/components/home-v2/spec-mode";
import { v2Pages } from "@/data/v2-pages-data";
import { lockedSlugFor, safeNext } from "@/lib/locked";
import { CAL_LINK, resolveToken } from "@/lib/placeholders";
import { CONTACT_EMAIL } from "@/lib/site";
import { ogImage } from "@/lib/v2-seo";

const { locked: L } = v2Pages;

// The gate. proxy.ts answers a locked case study with this page, under the
// study's own address, until the visitor has the passcode. It names nothing:
// the generic title and result come from data/v2-pages-data.ts.
export const metadata: Metadata = {
    title: { absolute: L.meta.title },
    description: L.meta.description,
    robots: { index: false, follow: false },
    alternates: { canonical: null },
    openGraph: { title: L.meta.title, description: L.meta.description, images: [{ url: ogImage("locked"), width: 1200, height: 630, alt: "A case study under NDA" }] },
    twitter: { card: "summary_large_image", title: L.meta.title, description: L.meta.description, images: [ogImage("locked")] },
};

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function LockedPage({ searchParams }: Props) {
    const q = await searchParams;
    const next = safeNext(q.next);
    const slug = lockedSlugFor(next) ?? "security-platform";
    const study = L.studies[slug];
    const problem = q.wait ? L.form.wait : q.wrong ? L.form.wrong : null;
    const cal = resolveToken(CAL_LINK);
    const mail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(L.ask.emailSubject)}`;

    return (
        <main id="main-content" tabIndex={-1} className="outline-none">
            <SpecGap className="h-16 md:h-28" />
            <section aria-labelledby="locked-h" className={`${GRID} items-start gap-y-12`}>
                <div className="col-span-4 md:col-span-7 md:col-start-1 lg:col-start-2">
                    <p className="v2-mono text-[12px] text-[var(--v2-muted)]">{L.eyebrow}</p>
                    <h1 id="locked-h" className="v2-display mt-6 text-[clamp(3rem,8vw,7rem)] italic leading-[0.92] text-[var(--v2-oxblood)]">
                        {L.heading}
                    </h1>
                    <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.6] text-[var(--v2-ink)]">{L.body}</p>

                    <form action="/api/unlock" method="post" className="mt-10 max-w-[28rem]">
                        <input type="hidden" name="next" value={next} />
                        <label htmlFor="passcode" className="v2-mono block text-[12px] text-[var(--v2-muted)]">
                            {L.form.label}
                        </label>
                        <div className="mt-2 flex items-stretch gap-3">
                            <input
                                id="passcode"
                                name="passcode"
                                type="password"
                                required
                                autoComplete="off"
                                spellCheck={false}
                                aria-invalid={problem ? true : undefined}
                                aria-describedby={problem ? "passcode-problem" : undefined}
                                className="min-h-11 w-full min-w-0 flex-1 border border-[var(--v2-rule)] bg-[#f7f3ec] px-3 text-[17px] text-[var(--v2-ink)] outline-none focus-visible:border-[var(--v2-oxblood)] focus-visible:ring-2 focus-visible:ring-[var(--v2-oxblood)]/30"
                            />
                            <button
                                type="submit"
                                className="v2-mono min-h-11 shrink-0 bg-[var(--v2-oxblood)] px-5 text-[14px] text-[var(--v2-paper)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--v2-oxblood)]"
                            >
                                {L.form.button}
                            </button>
                        </div>
                        {problem && (
                            <p id="passcode-problem" role="alert" className="mt-3 text-[15px] text-[var(--v2-oxblood)]">
                                {problem}
                            </p>
                        )}
                    </form>

                    <p className="mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-[var(--v2-rule)] pt-5 text-[15px]">
                        <span className="text-[var(--v2-muted)]">{L.ask.lead}</span>
                        {cal && (
                            <a href={cal} target="_blank" rel="noopener noreferrer" className="v2-link inline-flex min-h-6 items-center">
                                {L.ask.call} ↗
                            </a>
                        )}
                        <a href={mail} className="v2-link inline-flex min-h-6 items-center">
                            {L.ask.email}
                        </a>
                    </p>
                    <p className="v2-mono mt-6 text-[13px]">
                        <Link href={L.back.href} className="v2-link inline-flex min-h-6 items-center">
                            {L.back.label}
                        </Link>
                    </p>
                </div>

                {/* The study, face down: what it is and its result, never its screens. */}
                <figure className="col-span-4 md:col-span-5 md:col-start-8 md:pt-16 lg:col-span-4 lg:col-start-9">
                    <div className="relative rotate-[2deg] bg-[#f7f3ec] p-6 pb-7 shadow-[0_30px_50px_-30px_rgba(60,10,12,0.6)] md:p-8">
                        <span className="v2-mono absolute -top-3 right-5 rotate-[4deg] border border-[var(--v2-oxblood)] bg-[#f7f3ec] px-2 py-0.5 text-[12px] uppercase tracking-[0.05em] text-[var(--v2-oxblood)]">
                            {L.stamp}
                        </span>
                        <span aria-hidden className="block space-y-2 pb-6">
                            {[92, 78, 85, 60].map((w) => (
                                <span key={w} className="block h-3 bg-[var(--v2-ink)]/85" style={{ width: `${w}%` }} />
                            ))}
                        </span>
                        <figcaption>
                            <span className="v2-display block text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight text-[var(--v2-ink)]">{study.title}</span>
                            <span className="mt-2 block text-[15px] leading-snug text-[var(--v2-ink)]">{study.line}</span>
                            <span className="v2-mono mt-4 block text-[13px] text-[var(--v2-oxblood)]">{study.result}</span>
                        </figcaption>
                    </div>
                </figure>
            </section>
            <SpecGap className="h-32 md:h-52" />
        </main>
    );
}
