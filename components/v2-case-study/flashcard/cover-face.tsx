import Image from "@/components/ui/site-image";
import { fcV2 } from "@/data/v2-flashcard-data";
import { cn } from "@/lib/utils";

// The real cover card, cut out of the live-product screenshot.
export function CoverFace({ className, priority }: { className?: string; priority?: boolean }) {
    const { cover } = fcV2;
    const { crop } = cover;
    return (
        <div className={cn("relative h-full w-full overflow-hidden rounded-[18px] bg-[#0b0b0b] shadow-[0_28px_60px_-28px_rgba(10,4,4,0.85)]", className)}>
            <Image
                src={cover.src}
                alt={cover.alt}
                width={cover.w}
                height={cover.h}
                sizes="(min-width: 768px) 900px, 240vw"
                loading={priority ? "eager" : undefined} fetchPriority={priority ? "high" : undefined}
                draggable={false}
                className="pointer-events-none absolute max-w-none select-none"
                style={{
                    width: `${10000 / crop.w}%`,
                    height: `${10000 / crop.h}%`,
                    left: `${(-crop.x / crop.w) * 100}%`,
                    top: `${(-crop.y / crop.h) * 100}%`,
                }}
            />
        </div>
    );
}
