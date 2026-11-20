import type { Metadata } from "next";

import { SpecGap } from "@/components/home-v2/spec-mode";
import { FlashcardV2 } from "@/components/v2-case-study/flashcard/flashcard-v2";
import { fcV2 } from "@/data/v2-flashcard-data";
import { JsonLd } from "@/components/json-ld";
import { caseStudyCrumbs, v2Metadata } from "@/lib/v2-seo";

const { meta } = fcV2;

// The shell (paper, top bar, footer, redlines) comes from app/(site)/layout.tsx.
// Behind the passcode (lib/locked.ts, proxy.ts): only visitors who unlocked
// see this page, so its own metadata is never what a crawler or a link
// preview reads; they get the gate. The card is the generic NDA one.
export const metadata: Metadata = {
    ...v2Metadata({
        title: meta.title,
        description: meta.description,
        path: "/case-study/microlearning",
        card: "locked",
        cardAlt: "A case study under NDA, by Neha Chhillar",
    }),
    robots: { index: false, follow: false },
};

export default function V2FlashcardPage() {
    return (
        <main id="main-content" tabIndex={-1} className="outline-none">
            <JsonLd data={caseStudyCrumbs("Flashcard Builder", "microlearning")} />
            <SpecGap className="h-12 md:h-20" />
            <FlashcardV2 />
        </main>
    );
}
