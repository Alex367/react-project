import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

export type AppCardVariant = "surface" | "glass" | "muted" | "outline";

export interface AppCardProps extends HTMLAttributes<HTMLElement> {
    variant?: AppCardVariant;
    /** Adds hover elevation for clickable/linked cards. */
    interactive?: boolean;
    as?: ElementType;
    children?: ReactNode;
}

const variantClasses: Record<AppCardVariant, string> = {
    surface: "bg-content1 border border-divider shadow-small",
    glass: "bg-content1/80 backdrop-blur-md border border-divider shadow-medium",
    muted: "bg-content2 border border-transparent",
    outline: "bg-transparent border border-divider",
};

/**
 * Static surface primitive. Purely visual — for pressable cards keep using
 * HeroUI Card with isPressable, or wrap this in a button/link.
 */
export default function Card({
    variant = "surface",
    interactive = false,
    as: Tag = "div",
    className,
    children,
    ...props
}: Readonly<AppCardProps>) {
    return (
        <Tag
            className={cx(
                "rounded-large",
                variantClasses[variant],
                interactive && "transition-shadow hover:shadow-medium",
                className,
            )}
            {...props}
        >
            {children}
        </Tag>
    );
}
