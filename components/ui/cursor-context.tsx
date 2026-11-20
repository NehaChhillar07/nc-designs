"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";

type CursorVariant = "default" | "hover" | "tag";

interface CursorContextType {
    variant: CursorVariant;
    tagText: string | null;
    setCursor: (variant: CursorVariant, tagText?: string | null) => void;
    resetCursor: () => void;
}

const CursorContext = createContext<CursorContextType | null>(null);

export function CursorProvider({ children }: { children: ReactNode }) {
    // The provider sits in the root layout, so it outlives every page. A tag
    // set on one page (a desk print's "drag, or click to open") would follow
    // the visitor to the next one when a click navigates away before the
    // pointer ever "leaves". So a cursor state belongs to the page it was set
    // on, and reads as default anywhere else.
    const pathname = usePathname();
    const [state, setState] = useState<{ variant: CursorVariant; tagText: string | null; path: string | null }>({
        variant: "default",
        tagText: null,
        path: null,
    });
    const current = state.path === pathname;
    const variant = current ? state.variant : "default";
    const tagText = current ? state.tagText : null;

    // Stable identities: consumers keep these in effect deps (e.g. an
    // unmount-only cleanup that calls resetCursor). If they were recreated on
    // every render, each setCursor would re-run those cleanups and instantly
    // reset the cursor back to default.
    const setCursor = useCallback((newVariant: CursorVariant, newTagText: string | null = null) => {
        setState({ variant: newVariant, tagText: newTagText, path: window.location.pathname });
    }, []);

    const resetCursor = useCallback(() => {
        setState({ variant: "default", tagText: null, path: null });
    }, []);

    const value = useMemo(
        () => ({ variant, tagText, setCursor, resetCursor }),
        [variant, tagText, setCursor, resetCursor]
    );

    return (
        <CursorContext.Provider value={value}>
            {children}
        </CursorContext.Provider>
    );
}

export function useCursor() {
    const context = useContext(CursorContext);
    if (!context) {
        throw new Error("useCursor must be used within a CursorProvider");
    }
    return context;
}

// Non-throwing reader for consumers (e.g. the cursor itself) that may render
// outside a CursorProvider. Returns null instead of throwing.
export function useCursorOptional() {
    return useContext(CursorContext);
}
