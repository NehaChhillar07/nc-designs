"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCursorOptional } from "./cursor-context";

// Elements that should turn the arrow orange on hover.
const CLICKABLE_SELECTOR =
  "a, button, [data-clickable], input[type='submit'], input[type='button'], [role='button']";

// Text fields keep the native I-beam (globals.css); the custom one hides there.
const TEXT_FIELD_SELECTOR =
  "textarea, select, input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']):not([type='range']), [contenteditable]:not([contenteditable='false'])";

// Follow smoothing. 1 = locks to the pointer with no trail; lower = more trail.
// 0.35 keeps a light, buttery follow without reading as laggy.
const EASE = 0.35;

// The custom cursor runs only with a fine pointer and no reduced-motion,
// more-contrast or forced-colors preference (those users get their own
// system cursor, which they may have enlarged or recoloured). We read those via matchMedia through useSyncExternalStore so the
// value is SSR-safe and updates live if the user plugs in a mouse or toggles
// their reduced-motion setting.
function subscribeToEnvironment(onChange: () => void) {
  const queries = [
    window.matchMedia("(pointer: coarse)"),
    window.matchMedia("(prefers-reduced-motion: reduce)"),
    window.matchMedia("(prefers-contrast: more)"),
    window.matchMedia("(forced-colors: active)"),
  ];
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}

function getEnabledSnapshot() {
  const isTouch =
    window.matchMedia("(pointer: coarse)").matches ||
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const moreContrast =
    window.matchMedia("(prefers-contrast: more)").matches ||
    window.matchMedia("(forced-colors: active)").matches;
  return !isTouch && !reducedMotion && !moreContrast;
}

// Never active during SSR — keeps the native cursor until the client decides.
function getEnabledServerSnapshot() {
  return false;
}

export function CustomCursor() {
  // The moving node is positioned via a ref + direct transform, never React
  // state, so pointer movement does not re-render the component.
  const rootRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);

  const enabled = useSyncExternalStore(
    subscribeToEnvironment,
    getEnabledSnapshot,
    getEnabledServerSnapshot,
  );

  // Reads context when inside a CursorProvider, null otherwise.
  const cursorContext = useCursorOptional();
  const tagText = cursorContext?.tagText ?? null;
  const isTagVariant = cursorContext?.variant === "tag" && !!tagText;
  const showOrange = isHovering && !isTagVariant;

  // The native cursor stays until the custom one has proved it works: the
  // pointer-move handler below hides it only after the custom cursor has
  // drawn at the pointer. Single source of truth for the data-cursor
  // attribute the CSS in globals.css keys off.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-cursor", "native");
    return () => root.setAttribute("data-cursor", "native");
  }, [enabled]);

  // Pointer tracking + hover detection. All position work happens on the DOM
  // node directly inside one rAF loop — no per-frame React state.
  useEffect(() => {
    if (!enabled) return;
    const el = rootRef.current;
    if (!el) return;

    let rafId = 0;
    let currentX = -100;
    let currentY = -100;
    let targetX = -100;
    let targetY = -100;
    // Parked off-screen until the pointer is over the page.
    let parked = true;
    // Whether the native cursor has been handed over (hidden).
    let handedOver = false;
    const root = document.documentElement;

    // Hide the native cursor only once the custom one is really on screen:
    // rendered at a real size, at the pointer.
    const handOver = () => {
      if (handedOver) return;
      const box = el.firstElementChild?.getBoundingClientRect();
      if (!box || box.width < 4 || box.height < 4) return;
      handedOver = true;
      root.setAttribute("data-cursor", "none");
    };

    const parkOffscreen = () => {
      parked = true;
      targetX = -100;
      targetY = -100;
    };

    // A mousemove means the pointer is over the page, whether or not the page
    // has keyboard focus. Gating on focus left the cursor parked off-screen
    // (with the native one hidden) in embedded browsers and after clicking
    // into another window: no cursor at all.
    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      // Coming back from parked: appear at the pointer, don't glide in from the corner.
      if (parked) {
        parked = false;
        currentX = targetX;
        currentY = targetY;
        el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      handOver();
    };

    // Hover changes only when the pointer crosses an element boundary, so this
    // is far cheaper than an elementFromPoint() probe on every mousemove.
    const handleOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      setIsHovering(!!target?.closest(CLICKABLE_SELECTOR));
      // Over a text field the native I-beam shows (globals.css), so step aside.
      el.style.visibility = target?.closest(TEXT_FIELD_SELECTOR) ? "hidden" : "";
    };

    const handleLeave = () => {
      parkOffscreen();
      setIsHovering(false);
    };

    // The tab is hidden: park it, and the next move brings it straight back.
    const handleVisibility = () => {
      if (!document.hidden) return;
      parkOffscreen();
      currentX = -100;
      currentY = -100;
      setIsHovering(false);
    };

    const tick = () => {
      currentX += (targetX - currentX) * EASE;
      currentY += (targetY - currentY) * EASE;
      // transform + translate3d keeps this on the GPU compositor (no layout).
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseover", handleOver);
    document.addEventListener("mouseleave", handleLeave);
    document.addEventListener("visibilitychange", handleVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const defaultColor = "#000000";
  const hoverColor = "#C96114";

  return (
    <>
      <div
        ref={rootRef}
        className="custom-cursor-root"
        aria-hidden="true"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        {isTagVariant ? (
          <div className="custom-cursor-tag">{tagText}</div>
        ) : (
          <svg
            className="custom-cursor-arrow"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5.5 3.21V20.8C5.5 21.39 6.19 21.72 6.63 21.35L11.24 17.28L15.39 20.49C15.61 20.66 15.92 20.69 16.18 20.56L21.18 18.06C21.68 17.81 21.75 17.13 21.32 16.79L6.63 4.55C6.19 4.18 5.5 4.51 5.5 5.1V3.21Z"
              fill={showOrange ? hoverColor : defaultColor}
              // A white outline keeps it visible on any ground: the orange
              // hover arrow on oxblood buttons, the black one on dark cards.
              stroke="#ffffff"
              strokeWidth={1.25}
              strokeLinejoin="round"
              paintOrder="stroke"
            />
          </svg>
        )}
      </div>

      <style jsx global>{`
        .custom-cursor-root {
          position: fixed;
          top: 0;
          left: 0;
          pointer-events: none;
          z-index: 9999;
          will-change: transform;
        }

        .custom-cursor-arrow {
          display: block;
          transform: translate(-2px, -2px);
          /* White halo keeps the black arrow visible on dark sections
             (e.g. the unsaid hero) while staying invisible on light ones. */
          filter: drop-shadow(0 0 1.2px rgba(255, 255, 255, 0.95))
            drop-shadow(0 0 1px rgba(255, 255, 255, 0.6));
        }

        .custom-cursor-tag {
          transform: translate(-50%, -50%);
          padding: 6px 14px;
          border: 1.5px solid #000;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.95);
          color: #000;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.02em;
          white-space: nowrap;
          backdrop-filter: blur(8px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </>
  );
}
