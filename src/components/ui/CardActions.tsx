import type { ReactNode } from "react";
import { cx } from "./cx";

/**
 * Action row that closes a card. Actions come after the content they act on, so
 * the card can be read before it asks for a decision, and a rule separates them
 * from it. Leading on phones, where it lines up with the card's text; trailing
 * from sm. Spacing above stays with the caller via className.
 */
export default function CardActions({ className, children }: Readonly<{ className?: string; children: ReactNode }>) {
    return (
        <div className={cx("flex flex-wrap items-center gap-2 border-t border-divider pt-4 sm:justify-end", className)}>
            {children}
        </div>
    );
}
