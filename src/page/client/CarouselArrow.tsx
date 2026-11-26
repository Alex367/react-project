import type React from "react";
import { cx } from "@/components/ui/cx";

/**
 * Always visible on touch screens; hover-revealed on pointer devices, where
 * an invisible control would otherwise be unreachable by tap.
 */
function CarouselArrow({
    direction,
    onClick,
}: Readonly<{ direction: string; onClick: (e: React.MouseEvent) => void }>) {
    return (
        <button
            type="button"
            aria-label={direction === "left" ? "Previous image" : "Next image"}
            className={cx(
                "absolute top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-sm",
                "transition-all hover:bg-black/60",
                "opacity-90 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100",
                direction === "left" ? "left-2" : "right-2",
            )}
            onClick={onClick}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={direction === "left" ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                />
            </svg>
        </button>
    );
}

export default CarouselArrow;
