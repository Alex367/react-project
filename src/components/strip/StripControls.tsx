import type { ReactNode } from "react";
import { cx } from "@/components/ui/cx";

/**
 * Page toolbar. Narrow screens keep the controls left-aligned so a wrapped row
 * lines up with the page title and every control keeps its position when a
 * label changes width; from sm up the row goes back to trailing alignment.
 */
function StripControls({ children, className }: Readonly<{ children: ReactNode; className?: string }>) {
    return (
        <div className={cx("mb-6 flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3", className)}>
            {children}
        </div>
    );
}

export default StripControls;
