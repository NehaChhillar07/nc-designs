import NextImage, { type ImageProps } from "next/image";

// next/image, except for the passcode-locked case studies. Their files sit
// under /work/locked/, which proxy.ts only serves to a visitor holding the
// unlock cookie. The image optimizer fetches its source without the
// visitor's cookies, so it can't read them: those images are served as they
// are (the Next image docs' advice for sources that need authentication).
// They were resized to at most 2400px wide when they moved.
export const LOCKED_ASSETS = "/work/locked/";

export default function Image(props: ImageProps) {
    const locked = typeof props.src === "string" && props.src.startsWith(LOCKED_ASSETS);
    return <NextImage {...props} unoptimized={props.unoptimized || locked} />;
}
