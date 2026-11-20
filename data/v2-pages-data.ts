// Copy for the /v2 pages other than the homepage (data/home-v2-data.ts) and
// the case studies (not rebuilt yet; v2 links to the current ones).
// Repo rule: no hardcoded copy inside components — everything reads from here.
// Design rules: design-system/neha-portfolio/pages/home-v2.md

import { homeV2Data } from "@/data/home-v2-data";
import { firstDesignerEssay } from "@/data/writing-first-designer-data";
import { whereIsTheDeliverabilityEssay } from "@/data/writing-where-is-the-deliverability-data";

// Every v2 route in one place, so links never drift back to the old site.
export const V2 = {
    home: "/",
    work: "/#v2-work",
    resume: "/resume",
    workWithMe: "/work-with-me",
    writing: (slug: string) => `/writing/${slug}`,
    caseStudy: (slug: string) => `/case-study/${slug}`,
} as const;

// The essays reuse their existing content verbatim; only the layout is new.
export const v2Essays = {
    "first-designer": firstDesignerEssay,
    "where-is-the-deliverability": whereIsTheDeliverabilityEssay,
} as const;
export type V2EssaySlug = keyof typeof v2Essays;

export type JourneyStat = { prefix: string; value: number; suffix: string; label: string; decimals?: number };
export type JourneyStop = {
    id: string;
    mark: string;
    when: string;
    role: string;
    place: string;
    line: string;
    stats: JourneyStat[];
    work: string[];
    current?: boolean;
};

export const v2Pages = {
    essay: {
        back: "home",
        eyebrow: "writing",
        next: "read next",
        byline: "by",
        author: "neha chhillar",
    },

    resume: {
        meta: {
            title: "Resume · Neha Chhillar",
            description: "Product designer and builder for AI products. Resume.",
        },
        heading: "resume",
        sub: "the long version, stop by stop, with the work i made at each. the one-page pdf is a download away.",
        lookingFor: homeV2Data.hero.lookingFor,
        download: "download pdf",
        downloading: "preparing…",
        copy: "copy link",
        copied: "copied",
        downloadError: "the download didn’t start. try again, or email me for a copy.",
        file: "/Neha_Chhillar_Resume.pdf",

        // The on-screen resume is the route, oldest stop first. Facts come from
        // the PDF; `work` lists ids from homeV2Data.work.rows, so a stop's
        // prints and links never drift from the homepage. `mark` is the big
        // ghost numeral behind the stop.
        journeyLabel: "the route so far",
        readPrefix: "read",
        hereLabel: "you are here",
        stops: [
            {
                id: "du",
                mark: "2020",
                // Degree Jun 2020 – Jun 2023; Google UX certificate Feb 2023 (Neha, 2026-11-16).
                when: "jun 2020 – jun 2023",
                role: "english honours",
                place: "university of delhi · and google ux, coursera",
                line: "three years of reading closely, and a ux certificate in my final year. i shipped my first enterprise product eight months after it.",
                stats: [],
                work: [],
            },
            {
                id: "texlaculture",
                mark: "2023",
                when: "mar 2023 – aug 2024",
                role: "ux designer",
                place: "texlaculture · gurgaon",
                line: "founding designer of an hrms, from scratch: onboarding, hiring, attendance, learning, performance. 40+ modules folded into three modes.",
                stats: [
                    { prefix: "", value: 8, suffix: "k+", label: "employees in year one" },
                    { prefix: "+", value: 52, suffix: "%", label: "onboarding completion" },
                ],
                work: [],
            },
            {
                id: "infosec",
                mark: "2024",
                when: "aug 2024 – sep 2026",
                role: "product designer",
                place: "infosec ventures · gurgaon",
                line: "the only designer on a 10-year-old security platform. i rebuilt it as AI-native with one pm and eight engineers, and wrote front ends engineering shipped.",
                stats: [
                    { prefix: "+", value: 48, suffix: "%", label: "admin engagement" },
                    { prefix: "+", value: 32, suffix: "%", label: "report adoption" },
                    // Emirates 24|7, 9 Aug 2026: "more than 1.42 million visitors since its launch on 12 July 2025".
                    { prefix: "", value: 1.42, decimals: 2, suffix: "M", label: "cybercrime portal visitors, first year" },
                ],
                // Hidden for now (lib/locked.ts): "security-platform", "cybercrime-portal".
                work: ["microlearning"],
            },
            {
                id: "solo",
                mark: "2026",
                when: "2026, alongside",
                role: "on my own",
                place: "nights and weekends",
                line: "an app taken from idea to live, solo, and a roaming redesign built as working software.",
                stats: [{ prefix: "", value: 3, suffix: " weeks", label: "unsaid, idea to live" }],
                work: ["unsaid", "airtel-travel-mode"],
            },
            {
                id: "gemini",
                mark: "now",
                when: "oct 2026 – now",
                role: "product designer",
                place: "gemini solutions · bfsi",
                line: "designing wholesale banking for a leading UAE bank. one module of the platform, end to end.",
                stats: [],
                work: [],
                current: true,
            },
        ] as JourneyStop[],
    },

    // Rewritten for the new positioning: judgment and outcomes first, code as
    // the method. No pricing or packages (Neha's decision, 2026-09).
    workWithMe: {
        meta: {
            title: "Work with Neha Chhillar · Freelance product design",
            description:
                "Freelance product design for founders building AI products. I find the problem worth solving, and prove the answer works with real users.",
        },
        eyebrow: "freelance product design · for founders building AI products",
        // The hero is a sentence the founder finishes. Each "stuck on" answer
        // pulls the matching proof onto the desk: a real result from a real
        // project, with its source, never a number on its own. The finished
        // sentence travels with the booking as its note.
        lockedStamp: "under NDA",
        sentence: {
            pre: "i'm building",
            mid: "for",
            post: "and i'm stuck on",
            end: ".",
            labels: { building: "what you're building", who: "who it's for", stuck: "where you're stuck" },
            building: ["an AI product", "a SaaS platform", "an internal tool", "a consumer app", "a security product", "a fintech product", "a learning product", "a public service"],
            who: ["teams at work", "admins and IT", "security teams", "banks and finance teams", "learners", "everyday people", "a city or a government"],
            // Every answer deals a real screen with a sourced result. Numbers
            // are the case studies' own (Human Firewall: before and after, all
            // 10 migrated clients; eCrime Hub: Emirates 24|7, Aug 2026).
            // The Infosec proofs (locked: true) are behind the passcode
            // (lib/locked.ts): no screens, generic names, the result stays.
            stuck: [
                {
                    id: "onboarding",
                    label: "onboarding",
                    value: "+48%",
                    what: "admin engagement",
                    source: "security platform · four questions replaced the campaign form. all 10 migrated clients, before and after",
                    // Hidden for now (lib/locked.ts): the result stays, the link goes.
                    // href: "/case-study/security-platform",
                    // link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "support",
                    label: "too many support tickets",
                    value: "−20%",
                    what: "feature and bug escalations",
                    source: "security platform · roughly, on onboarded customers",
                    // Hidden for now (lib/locked.ts): the result stays, the link goes.
                    // href: "/case-study/security-platform",
                    // link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "reports",
                    label: "reports nobody opens",
                    value: "+32%",
                    what: "report adoption",
                    source: "security platform · portal downloads, the same 10 clients",
                    // Hidden for now (lib/locked.ts): the result stays, the link goes.
                    // href: "/case-study/security-platform",
                    // link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "finishing",
                    label: "getting people to finish",
                    value: "20% → 80%",
                    what: "training completion",
                    source: "microlearning builder · live on 10 enterprise clients",
                    href: "/case-study/microlearning",
                    link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "acting",
                    label: "getting people to act",
                    value: "1.42M",
                    what: "visitors in its first year",
                    source: "cybercrime portal · for a government client. every report click alerts a security team",
                    // Hidden for now (lib/locked.ts): the result stays, the link goes.
                    // href: "/case-study/cybercrime-portal",
                    // link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "scale",
                    label: "content that has to scale",
                    value: "40+",
                    what: "pages from three templates",
                    source: "cybercrime portal · in arabic and english, for a government client",
                    // Hidden for now (lib/locked.ts): the result stays, the link goes.
                    // href: "/case-study/cybercrime-portal",
                    // link: "read how · passcode",
                    locked: true,
                },
                {
                    id: "first",
                    label: "shipping the first version",
                    value: "3 weeks",
                    what: "idea to live, solo",
                    source: "unsaid · designed in claude design, built in claude code",
                    href: "/case-study/unsaid",
                    link: "read how",
                    image: { src: "/work/unsaid/home-dark.png", alt: "The unsaid home screen: say the thing you've never said", position: "center top", ratio: 4 / 3 },
                },
                {
                    id: "safety",
                    label: "keeping a community safe",
                    value: "2 layers",
                    what: "of moderation before anything posts",
                    source: "unsaid · rules, then an AI safety model. crisis gets a soft door, not a block",
                    href: "/case-study/unsaid",
                    link: "read how",
                    image: { src: "/work/unsaid/your-turn.png", alt: "unsaid's write screen: say the thing you've never said, no name, ever", position: "center 52%", ratio: 4 / 3 },
                },
                {
                    id: "trust",
                    label: "users who don't trust the bill",
                    value: "₹41",
                    what: "= ₹35 + ₹6, every charge named",
                    source: "airtel travel mode · a self-initiated concept, built as a working prototype",
                    href: "/case-study/airtel-travel-mode",
                    link: "read how",
                    image: { src: "/work/airtel-v2/dashboard-day-3-ledger.png", alt: "The Airtel Travel Mode ledger: ₹41 you didn't start, itemised as ₹35 voicemail divert and ₹6 for a declined call", position: "center 24%", ratio: 4 / 3 },
                },
                {
                    id: "idea",
                    label: "proving an idea before building it",
                    value: "1 trip",
                    what: "drives every screen, in code",
                    source: "airtel travel mode · not launched. try the prototype on its page",
                    href: "/case-study/airtel-travel-mode",
                    link: "read how",
                    image: { src: "/work/airtel-v2/lock-connected.png", alt: "Airtel Travel Mode's lock screen on landing: you are in Singapore, and you are online", position: "center 34%", ratio: 4 / 3 },
                },
            ],
            hint: "pick yours. the proof changes with it",
            // The proof cycles until the visitor picks; this stops it (WCAG 2.2.2).
            cycle: { pause: "Pause the changing proof", play: "Play the changing proof" },
            note: "your sentence comes with the booking",
        },
        body: "i find the problem worth solving, test the answer with real users as working software, and hand your engineers a front end they can ship on.",
        whoFor: {
            heading: "who this is for",
            body: "founders and small teams building AI products, who need product judgment, not just screens.",
        },
        availability: "open to freelance projects, and to full-time product designer and product builder roles.",
        cta: {
            book: "schedule a call",
            note: "thirty minutes. no deck needed.",
            email: "or email me",
            emailSubject: "Project inquiry",
        },
    },

    // The gate in front of the three Infosec Ventures studies (lib/locked.ts,
    // proxy.ts). Public copy, so no product, client or source names: those
    // live only inside the studies.
    locked: {
        meta: {
            title: "Under NDA · Neha Chhillar",
            description: "A case study under NDA. Ask Neha for the passcode.",
        },
        eyebrow: "case study · under NDA",
        stamp: "under NDA",
        heading: "this one's under NDA.",
        body: "the work and the numbers are real, but the client's screens stay private. ask me for the passcode: it opens all three NDA studies on this device for 30 days.",
        studies: {
            "security-platform": {
                title: "an AI-native security platform",
                line: "a 10-year-old enterprise security platform, rebuilt AI-native, as the only designer.",
                result: "admin engagement +48%",
            },
            microlearning: {
                title: "a microlearning builder",
                line: "security training that people actually finish, on 10 enterprise clients.",
                result: "completion 20% → 80%",
            },
            "cybercrime-portal": {
                title: "a cybercrime reporting portal",
                line: "a public reporting portal for a government client, in arabic and english.",
                result: "1.42M visitors, first year",
            },
        },
        form: {
            label: "passcode",
            button: "open it",
            wrong: "that's not it. try again, or ask me for it.",
            wait: "too many tries for now. give it ten minutes, or ask me for the passcode.",
        },
        ask: {
            lead: "no passcode yet?",
            call: "schedule a call",
            email: "or email me",
            emailSubject: "passcode for your NDA case studies",
        },
        back: { href: V2.home, label: "← back to the desk" },
    },

    notFound: {
        code: "404",
        heading: "nothing filed here.",
        body: "the link may be old, or the page moved. everything else is still on the desk.",
        links: [
            { href: V2.home, label: "home" },
            { href: V2.work, label: "work" },
            { href: V2.resume, label: "resume" },
        ],
    },

    connect: {
        heading: "say hi.",
        lead: "the fastest way to reach me is email. or schedule a call.",
        close: "close",
        copyHint: "click to copy",
        copied: "copied",
        call: "schedule a call",
        callNote: "thirty minutes, no deck needed",
        linkedin: "linkedin",
        resume: "resume",
    },
};
