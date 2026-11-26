import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { statusSurface, type StatusTone } from "./statusTokens";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    tone?: StatusTone;
    /** Small leading dot as a non-color-only signal when there is no icon. */
    dot?: boolean;
    icon?: ReactNode;
    children?: ReactNode;
}

/** Compact status chip: tinted surface + readable text. */
export default function Badge({
    tone = "neutral",
    dot = false,
    icon,
    className,
    children,
    ...props
}: Readonly<BadgeProps>) {
    return (
        <span
            className={cx(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                statusSurface[tone],
                className,
            )}
            {...props}
        >
            {icon}
            {dot && !icon && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />}
            {children}
        </span>
    );
}
