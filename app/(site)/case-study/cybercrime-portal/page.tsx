import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SpecGap } from "@/components/home-v2/spec-mode";
import { EcrimeV2 } from "@/components/v2-case-study/ecrime/ecrime-v2";
import { ecV2 } from "@/data/v2-ecrime-hub-data";
import { JsonLd } from "@/components/json-ld";
import { isHidden } from "@/lib/locked";
import { caseStudyCrumbs, v2Metadata } from "@/lib/v2-seo";

const { meta } = ecV2;

// The shell (paper, top bar, footer, redlines) comes from app/(site)/layout.tsx.
// Behind the passcode (lib/locked.ts, proxy.ts): only visitors who unlocked
// see this page, so its own metadata is never what a crawler or a link
// preview reads; they get the gate. The card is the generic NDA one.
// Hidden for now: the 404 carries none of the study's own metadata.
export const metadata: Metadata = isHidden("cybercrime-portal")
    ? {}
    : {
            ...v2Metadata({
                title: meta.title,
                description: meta.description,
                path: "/case-study/cybercrime-portal",
                card: "locked",
                cardAlt: "A case study under NDA, by Neha Chhillar",
            }),
            robots: { index: false, follow: false },
        };

export default function V2EcrimeHubPage() {
    // Hidden for now (lib/locked.ts).
    if (isHidden("cybercrime-portal")) notFound();
    return (
        <main id="main-content" tabIndex={-1} className="outline-none">
            <JsonLd data={caseStudyCrumbs("eCrime Hub", "cybercrime-portal")} />
            <SpecGap className="h-12 md:h-20" />
            <EcrimeV2 />
        </main>
    );
}
