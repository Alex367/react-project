import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { statusIcon, statusSurface, type StatusTone } from "./statusTokens";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
    tone?: StatusTone;
    title?: ReactNode;
    /** Optional trailing content (e.g. an action button). */
    action?: ReactNode;
    children?: ReactNode;
}

/**
 * Inline status banner: icon + color + text, never color alone.
 * Replaces the ad-hoc yellow/red/amber strips.
 */
export default function Alert({ tone = "info", title, action, className, children, ...props }: Readonly<AlertProps>) {
    return (
        <div
            role={tone === "danger" ? "alert" : "status"}
            className={cx("flex items-start gap-3 rounded-medium border p-4", statusSurface[tone], className)}
            {...props}
        >
            {statusIcon[tone]}
            <div className="min-w-0 flex-1 text-sm">
                {title && <p className="font-semibold">{title}</p>}
                {children && <div className={title ? "mt-1" : undefined}>{children}</div>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}
