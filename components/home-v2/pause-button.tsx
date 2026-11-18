"use client";

// The pause control for anything that moves by itself: looping clips and the
// auto-cycling proof (WCAG 2.2.2). A small paper tag in mono, so it reads as
// part of the print rather than a video player's chrome.

import { homeV2Data } from "@/data/home-v2-data";
import { cn } from "@/lib/utils";

const { media } = homeV2Data;

export function PauseButton({
    paused,
    onToggle,
    label,
    className,
}: {
    paused: boolean;
    onToggle: () => void;
    /** Screen-reader names, when "clip" isn't the right word. */
    label?: { pause: string; play: string };
    className?: string;
}) {
    const names = label ?? { pause: media.pauseLabel, play: media.playLabel };
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={paused ? names.play : names.pause}
            className={cn(
                "v2-mono inline-flex min-h-6 items-center gap-1.5 border border-[var(--v2-rule)] bg-[#f7f3ec] px-2 text-[12px] leading-none text-[var(--v2-ink)] transition-colors hover:border-[var(--v2-oxblood)] hover:text-[var(--v2-oxblood)]",
                className,
            )}
        >
            {paused ? (
                <svg aria-hidden width="8" height="9" viewBox="0 0 8 9" className="fill-current">
                    <path d="M0 0 8 4.5 0 9z" />
                </svg>
            ) : (
                <svg aria-hidden width="8" height="9" viewBox="0 0 8 9" className="fill-current">
                    <rect width="2.6" height="9" />
                    <rect x="5.4" width="2.6" height="9" />
                </svg>
            )}
            {paused ? media.play : media.pause}
        </button>
    );
}
