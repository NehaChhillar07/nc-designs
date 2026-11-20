// Content for homepage 2.0 (/v2).
// Repo rule: no hardcoded copy inside components — everything reads from this file.
// Design rules for this page: design-system/neha-portfolio/pages/home-v2.md
//
// Word budget: about 250 visible words for the whole page. Before adding a
// line, cut one.

import { TESTIMONIAL_ENG, TESTIMONIAL_PM } from "@/lib/placeholders";

export type WorkStatus = "shipped" | "live" | "prototype" | "client";

// Where a piece rests on the hero desk. x/y are percentages of the desk,
// w is the piece's width (desktop widths are designed at 1440 and shrink with
// the viewport below that), r its resting tilt in degrees. Desktop and phone
// have separate homes because the desk has a different shape on each.
export type DeskHome = { x: number; y: number; w: number; r: number };
export type DeskPlacement = { desktop: DeskHome; phone: DeskHome };
// Where a pile member moves when the pile fans out (relative to its stacked spot).
export type DeskFan = { desktop: { dx: number; dy: number; r: number }; phone: { dx: number; dy: number; r: number } };

// Featured work is big on the desk and gets a tall row in the list. The rest
// sits in the "more work" pile and gets compact rows.
export type WorkTier = "featured" | "more";

export type WorkRow = {
    id: string;
    name: string;
    // One line, a fact or a number. YC style: name + outcome.
    outcome: string;
    status: WorkStatus;
    year: string;
    href: string;
    thumb: string;
    thumbAlt: string;
    readingTime: string;
    tier: WorkTier;
    desk: DeskPlacement;
    // Pile members only.
    fan?: DeskFan;
    // Behind the passcode (lib/locked.ts): it shows face down, as a redacted
    // print with its generic name and result, never its screens. thumb is "".
    locked?: { line: string; result: string };
};

// The current role. The client stays unnamed until Neha confirms the NDA
// allows it; then set CLIENT to "First Abu Dhabi Bank".
const COMPANY = "gemini solutions";
const CLIENT = "a leading UAE bank";

export const homeV2Data = {
    meta: {
        title: "Neha Chhillar · Product designer",
        description:
            "Product designer and builder for AI products. I find the problem worth solving, and prove the answer works with real users before engineering builds it.",
        url: "/",
    },

    topBar: {
        name: "neha chhillar",
        // Bump by hand when the page changes.
        // What she is doing right now, Paco-style. Update when it changes.
        updated: `now: ${COMPANY} · bfsi`,
        specToggle: "redlines",
        specHint: "S",
        // The S shortcut can be switched off (WCAG 2.1.4). aria-pressed carries on/off.
        specKeyLabel: "S key shortcut for redlines",
        specKeyOff: "off",
        specKeyTitle: { on: "S key shortcut is on. Click to turn it off.", off: "S key shortcut is off. Click to turn it on." },
        resume: "resume",
        resumeHref: "/resume",
        homeHref: "/",
        connect: "connect",
    },

    // The pause control on anything that moves by itself (WCAG 2.2.2).
    media: { pause: "pause", play: "play", pauseLabel: "Pause the clip", playLabel: "Play the clip" },

    // Plays once per visit before the hero. Any click or key skips it.
    // The last word holds while the page arrives behind it.
    greeting: ["hey", "hiii", "ok hi.", "i’m neha"],

    // The hero is a desk: the work sits on it as pieces you can drag, throw
    // and inspect. Scrolling (or "tidy up") files every piece into its row in
    // the work list below, and scrolling back up scatters them again.
    desk: {
        tidy: "tidy up",
        // Read by assistive tech and shown as the cursor tag over a piece.
        pieceHint: "drag, or click to open",
        open: "open case study",
        // Locked work (lib/locked.ts): its print lies face down, and opening it
        // asks for the passcode.
        lockedStamp: "under NDA",
        lockedMeta: "under NDA · passcode",
        lockedOpen: "open with the passcode",
        // Arrow keys nudge a focused piece; Shift moves it further.
        keysHint: "arrow keys move it. enter opens it.",
        note: {
            // Kumar's line, in her own hand: evidence over taste.
            lines: ["users said", "> i think"],
            desk: { desktop: { x: 51, y: 66, w: 150, r: -4 }, phone: { x: 68, y: 65, w: 96, r: 5 } },
        },
        polaroid: {
            caption: "me, probably redlining something",
            // The polaroid is a component with variants: hover or tap it and a
            // Figma-style properties panel swaps the photo, which develops
            // from a negative into a print. Named by what each photo shows
            // (the /about filenames don't always match). Captions are Neha's
            // to rewrite.
            // The inspect frame names it like a component layer.
            layer: "me.polaroid",
            variantLabel: "variant",
            panelTitle: "polaroid · properties",
            variants: [
                { id: "default", label: "default", caption: "me, probably redlining something", src: "/hero-portrait.jpg", alt: "Neha Chhillar", position: "top" },
                { id: "june", label: "with june", caption: "me and june", src: "/about/about-night-selfie.jpeg", alt: "Neha with June, her shih tzu, at night", position: "center 35%" },
                { id: "june-solo", label: "june", caption: "june, the actual boss", src: "/about/about-standing-pose.png", alt: "June, a shih tzu, looking at the camera", position: "center 40%" },
                { id: "mountains", label: "mountains", caption: "a puppy, a mountain", src: "/about/about-puppy-mountains.jpeg", alt: "Neha holding a puppy outdoors in the hills", position: "center 30%" },
                { id: "travel", label: "travel", caption: "somewhere old and beautiful", src: "/about/about-yamuna-ghat.jpeg", alt: "A carved white marble archway", position: "center" },
                { id: "golden", label: "golden", caption: "golden hour, again", src: "/about/about-golden-hour-selfie.jpeg", alt: "Neha in a yellow top, in warm light", position: "center 45%" },
                { id: "night", label: "night", caption: "night out", src: "/about/about-night-balcony-portrait.jpeg", alt: "Neha on a balcony at night", position: "center 60%" },
                {
                    id: "moving",
                    label: "moving ▶",
                    caption: "never still for long",
                    src: "/about/about-video-moment-1.jpg",
                    video: "/about/about-video-moment-1.mp4",
                    alt: "A short clip, walking",
                    position: "center",
                },
            ],
            // y 6, not 3: the inspect label above it clears the top bar.
            desk: { desktop: { x: 89, y: 6, w: 125, r: 5 }, phone: { x: 72, y: 1, w: 80, r: 6 } },
        },
        pileLabel: {
            text: "more work",
            desk: { desktop: { x: 76.5, y: 88 }, phone: { x: 3, y: 84 } },
        },
        // The current BFSI work, under NDA: a print of a redacted page.
        nda: {
            tag: "under nda",
            year: "2026",
            // The facts stay readable; only the screen's values are blacked out.
            company: "Gemini Solutions",
            industry: "wholesale banking · bfsi",
            label: "wholesale banking",
            // Under the card in the phone deck; the print already names the work.
            client: "for a leading UAE bank",
            meta: "under NDA · 2026",
            open: "ask me about it",
            desk: { desktop: { x: 63, y: 50, w: 185, r: 7 }, phone: { x: 2, y: 54, w: 140, r: -5 } },
        },
    },

    hero: {
        first: "neha",
        last: "chhillar",
        // Positioning: judgment and outcomes first. Code is the method (it makes
        // the evidence real), never the headline.
        line: "product designer. i find the problem worth solving, and prove the answer works.",
        note: "my prototypes are real code, so the user tests are real too.",
        // Phones only: two scannable lines instead of the bio paragraph.
        currently: { label: "currently", text: `${COMPANY} · wholesale banking, bfsi` },
        previously: { label: "previously", text: "first designer at two companies · enterprise security" },
        // The role she wants next (Neha, 2026-11-16). Shown on home, the resume and work-with-me.
        lookingFor: { label: "looking for", text: "product designer and product builder roles, with an eye for the whole user and product experience" },
        seeWork: "see the work",
        portrait: "/hero-portrait.jpg",
        portraitAlt: "Neha Chhillar",
        // Benji style: the proof sits inside a sentence, with the project linked.
        bio: {
            // Leads with the current role, then the track record.
            now: `now at ${COMPANY}, designing wholesale banking for ${CLIENT}. i own one module of the platform, end to end.`,
            // Phones only.
            short: "before that, first designer at two companies.",
            before: "before that, first designer at two companies. i rebuilt",
            linkText: "a 10-year-old security platform",
            // Hidden for now (lib/locked.ts): plain text until the study is back.
            // linkHref: "/case-study/security-platform",
            linkHref: "",
            // "solo" read as no team; she was the only designer, with 1 PM and 8 engineers.
            after: "as an AI-native platform, as the only designer. it serves 100+ enterprise clients.",
        },
    },

    // YC style: numbers instead of adjectives.
    // Numbers count up on arrival, so value is a number and the symbols sit apart.
    proof: [
        // One outcome per line, each from a shipped project.
        { prefix: "", value: 80, suffix: "%", label: "training completion, was 20%" },
        { prefix: "+", value: 52, suffix: "%", label: "onboarding completion" },
        { prefix: "+", value: 48, suffix: "%", label: "engagement after the rebuild" },
    ],

    work: {
        heading: "work",
        statusLabels: {
            shipped: "shipped",
            live: "live",
            prototype: "prototype",
            client: "client",
        } satisfies Record<WorkStatus, string>,
        cursorPrefix: "read",
        moreHeading: "more work",
        // The phone deck.
        deckHeading: "work",
        // Its region name: the full index below is also "work", and two
        // regions with one name read as a duplicate to a screen reader.
        deckLabel: "featured work",
        deckFeatured: "featured",
        deckPrev: "previous project",
        deckNext: "next project",
        rows: [
            // Hidden for now (lib/locked.ts).
            // {
            //     // Public names only from here: the real names live inside the
            //     // locked studies (lib/locked.ts).
            //     id: "security-platform",
            //     name: "security platform",
            //     outcome: "admins launch without calling support. engagement +48%",
            //     status: "shipped",
            //     year: "2025–26",
            //     href: "/case-study/security-platform",
            //     thumb: "",
            //     thumbAlt: "",
            //     locked: { line: "AI-native enterprise security", result: "engagement +48%" },
            //     readingTime: "8 min",
            //     tier: "featured",
            //     desk: { desktop: { x: 52, y: 5, w: 400, r: -3 }, phone: { x: 3, y: 0, w: 220, r: -3 } },
            // },
            {
                id: "microlearning",
                name: "microlearning builder",
                outcome: "training completion from 20% to 80%. engineering built on my prototype",
                status: "shipped",
                year: "2025",
                href: "/case-study/microlearning",
                thumb: "",
                thumbAlt: "",
                locked: { line: "security training people finish", result: "completion 20% → 80%" },
                readingTime: "6 min",
                tier: "featured",
                // In the security platform's spot while that study is hidden. Was:
                // desk: { desktop: { x: 80, y: 30, w: 250, r: 4 }, phone: { x: 47, y: 33, w: 170, r: 4 } },
                desk: { desktop: { x: 55, y: 8, w: 330, r: -3 }, phone: { x: 3, y: 0, w: 220, r: -3 } },
            },
            {
                id: "unsaid",
                name: "unsaid",
                outcome: "idea to live product, solo, in three weeks",
                status: "live",
                year: "2026",
                href: "/case-study/unsaid",
                thumb: "/work/thumbs/unsaid-v2.png",
                thumbAlt: "unsaid app screens",
                readingTime: "6 min",
                tier: "more",
                desk: { desktop: { x: 73, y: 64, w: 170, r: -4 }, phone: { x: 30, y: 78, w: 112, r: -4 } },
                fan: { desktop: { dx: -175, dy: 24, r: -7 }, phone: { dx: -88, dy: 6, r: -8 } },
            },
            {
                id: "airtel-travel-mode",
                name: "Airtel Travel Mode",
                outcome: "roaming that explains itself before you call support. self-initiated concept, working prototype",
                status: "prototype",
                year: "2026",
                href: "/case-study/airtel-travel-mode",
                thumb: "/work/thumbs/airtel-travel-mode.png",
                thumbAlt: "Airtel Travel Mode screens",
                readingTime: "9 min",
                tier: "more",
                desk: { desktop: { x: 73.6, y: 65, w: 170, r: 2 }, phone: { x: 31, y: 79, w: 112, r: 2 } },
                fan: { desktop: { dx: 0, dy: -6, r: 1 }, phone: { dx: 0, dy: -4, r: 1 } },
            },
            // Hidden for now (lib/locked.ts).
            // {
            //     id: "cybercrime-portal",
            //     name: "cybercrime portal",
            //     // "<3 clicks, down from 6+" waits for a source (see the v2 study's notes).
            //     outcome: "1.42 million visitors in its first year, for a government client. every report click alerts a security team",
            //     status: "client",
            //     year: "2025",
            //     href: "/case-study/cybercrime-portal",
            //     thumb: "",
            //     thumbAlt: "",
            //     locked: { line: "public reporting, government client", result: "1.42M visitors, year one" },
            //     readingTime: "4 min",
            //     tier: "more",
            //     desk: { desktop: { x: 74.2, y: 66, w: 170, r: 6 }, phone: { x: 32, y: 80, w: 112, r: 6 } },
            //     fan: { desktop: { dx: 175, dy: 20, r: 8 }, phone: { dx: 92, dy: 8, r: 9 } },
            // },
        ] as WorkRow[],
    },

    // Each principle is a promise with a receipt: the project that proves it.
    principles: {
        heading: "how i work",
        items: [
            {
                line: "i start with the problem, not the screen.",
                receipt: "low compromise meant low engagement, not low risk",
                // Hidden for now (lib/locked.ts).
                // href: "/case-study/security-platform",
            },
            {
                line: "my calls come with evidence, not taste.",
                receipt: "my pm put it better, below",
                href: "#v2-kind",
            },
            {
                line: "i test ideas as working software, so the team learns before it builds.",
                receipt: "engineering shipped the microlearning builder on my front end",
                href: "/case-study/microlearning",
            },
            {
                line: "i own the outcome, end to end.",
                receipt: "first designer at two companies",
            },
        ],
    },

    // Jenny Wen style log. Dates are from when each piece went up; edit freely.
    lately: {
        heading: "lately",
        nowLabel: "now",
        items: [
            { date: "oct 2026", text: `joined ${COMPANY}. designing wholesale banking for ${CLIENT}` },
            { date: "sep 2026", text: "redesigned airtel roaming as a travel mode", href: "/case-study/airtel-travel-mode" },
            { date: "aug 2026", text: "wrote “where is the deliverability?”", href: "/writing/where-is-the-deliverability" },
            { date: "jul 2026", text: "wrote what being the first designer costs you", href: "/writing/first-designer" },
            { date: "jul 2026", text: "shipped unsaid, solo", href: "/case-study/unsaid" },
        ],
    },

    // Excerpts are verbatim fragments of the full quotes in lib/placeholders.ts.
    // `token` is the full quote: it gates the item (while unreplaced,
    // production hides it) and is shown in full on the profile card.
    kindWords: {
        heading: "kind words",
        items: [
            {
                token: TESTIMONIAL_PM,
                excerpt:
                    "Neha finds the problem herself, shows up with a working version, and defends her calls with what users said, not with taste. Rare.",
                name: "Kumar Deepam",
                role: "product manager",
                team: "security platform",
                avatar: "/testimonials/kumar.png",
            },
            {
                token: TESTIMONIAL_ENG,
                excerpt: "It was working code, proper states, same tokens as the Figma file.",
                name: "Deepanshu Sharma",
                role: "senior full stack engineer",
                team: "security platform",
                avatar: "/testimonials/deepanshu.png",
            },
        ],
    },

    footer: {
        line: "say hi.",
        // The fixed pill on phones.
        pill: "say hi",
        copyHint: "click to copy",
        copied: "copied",
        call: "schedule a call",
        linkedin: "linkedin",
        github: "github",
        workWithMe: "work with me",
        workWithMeHref: "/work-with-me",
        resume: "resume",
        resumeHref: "/resume",
        // Commits are in +05:30, so the clock runs on India time.
        timeZone: "Asia/Kolkata",
        timeLabel: "ist",
    },
};

export type HomeV2Data = typeof homeV2Data;
