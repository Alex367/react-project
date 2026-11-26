import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export interface SectionLabelProps extends HTMLAttributes<HTMLElement> {
    /** Element to render; pass the heading level the surrounding outline needs. */
    as?: ElementType;
    children?: ReactNode;
}

/**
 * The small uppercase label that sits above a section or a single value.
 * One typography for every one of them: text-foreground-500 is the lightest
 * ink that still clears AA contrast at this size, so labels do not fade out.
 * Layout (margins) stays with the caller via className.
 */
export default function SectionLabel({ as: Tag = "p", className, children, ...props }: Readonly<SectionLabelProps>) {
    return (
        <Tag
            className={cx("text-xs font-semibold uppercase tracking-widest text-foreground-500", className)}
            {...props}
        >
            {children}
        </Tag>
    );
}
