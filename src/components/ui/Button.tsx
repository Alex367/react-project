import { Button as HeroButton, type ButtonProps as HeroButtonProps } from "@heroui/react";
import { forwardRef } from "react";
import { cx } from "./cx";

export type AppButtonVariant =
    | "primary"
    | "secondary"
    | "ghost"
    | "warning"
    | "warning-soft"
    | "danger"
    | "danger-soft"
    | "danger-ghost"
    | "success"
    | "purple"
    | "purple-soft";
export type AppButtonSize = "sm" | "md" | "lg";

export interface AppButtonProps extends Omit<HeroButtonProps, "variant" | "size" | "color"> {
    /** Visual role of the button; replaces ad-hoc color/variant combos. */
    variant?: AppButtonVariant;
    size?: AppButtonSize;
}

const sizeClasses: Record<AppButtonSize, string> = {
    // 44px minimum touch target; sm only trims horizontal padding.
    sm: "h-11 px-3 text-sm",
    // 44px — minimum touch target.
    md: "h-11 px-4 text-sm",
    lg: "h-12 px-5 text-base",
};

/**
 * Icon-only buttons are square. HeroUI sizes them from its own `size` prop,
 * which this component does not forward, so the box is set here — and the
 * horizontal padding above is dropped, or the icon would sit off-centre.
 * `sm` is below the 44px target on purpose: it is for icons nested inside
 * another control, such as the clear button of an input.
 */
const iconSizeClasses: Record<AppButtonSize, string> = {
    sm: "h-9 w-9 min-w-9 px-0",
    md: "h-11 w-11 min-w-11 px-0",
    lg: "h-12 w-12 min-w-12 px-0",
};

const variantProps: Record<AppButtonVariant, { hero: Partial<HeroButtonProps>; className: string }> = {
    primary: {
        hero: { color: "primary", variant: "solid" },
        className: "font-semibold",
    },
    secondary: {
        hero: { variant: "bordered" },
        className: "font-medium border-1 border-default-200 bg-content1 text-foreground hover:bg-content2",
    },
    ghost: {
        hero: { variant: "light" },
        className: "font-medium text-foreground-600",
    },
    warning: {
        hero: { color: "warning", variant: "solid" },
        className: "font-semibold",
    },
    "warning-soft": {
        hero: { color: "warning", variant: "flat" },
        className: "font-medium bg-warning-50 text-warning-700",
    },
    danger: {
        hero: { color: "danger", variant: "solid" },
        className: "font-semibold",
    },
    "danger-soft": {
        hero: { color: "danger", variant: "flat" },
        className: "font-medium bg-danger-50 text-danger-700",
    },
    "danger-ghost": {
        hero: { color: "danger", variant: "light" },
        className: "font-medium text-danger-600",
    },
    success: {
        hero: { color: "success", variant: "solid" },
        className: "font-semibold",
    },
    purple: {
        hero: { color: "secondary", variant: "solid" },
        className: "font-semibold",
    },
    "purple-soft": {
        hero: { color: "secondary", variant: "flat" },
        className: "font-medium bg-secondary-50 text-secondary-700",
    },
};

/**
 * Token-styled button. Use instead of raw HeroUI Button or a hand-rolled
 * <button>; behavior (press, focus ring, loading spinner) comes from HeroUI.
 *
 * One exception: HeroUI's Popover/Dropdown triggers match their child against
 * their own Button by reference, so a trigger has to stay a raw HeroUI Button
 * or it silently loses the onPress contract.
 */
const Button = forwardRef<HTMLButtonElement, AppButtonProps>(function Button(
    { variant = "primary", size = "md", isIconOnly = false, className, ...props },
    ref,
) {
    const conf = variantProps[variant];
    return (
        <HeroButton
            ref={ref}
            radius="md"
            {...conf.hero}
            isIconOnly={isIconOnly}
            {...props}
            className={cx(isIconOnly ? iconSizeClasses[size] : sizeClasses[size], conf.className, className)}
        />
    );
});

export default Button;
