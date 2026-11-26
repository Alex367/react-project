import { Tooltip } from "@heroui/react";
import type { ReactNode } from "react";

/**
 * One look for every action hint: a short delay so it never flickers on a
 * pass-by, small readable text, capped width. The extra <span> keeps the hint
 * alive over disabled buttons, which swallow pointer events on their own.
 */
export default function HintTooltip({ hint, children }: Readonly<{ hint: string; children: ReactNode }>) {
    return (
        <Tooltip
            content={hint}
            delay={400}
            closeDelay={0}
            placement="top"
            classNames={{ content: "max-w-64 px-3 py-2 text-xs text-foreground-600" }}
        >
            <span className="inline-flex">{children}</span>
        </Tooltip>
    );
}
