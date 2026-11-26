import { forwardRef } from "react";
import { type CustomContentProps, SnackbarContent } from "notistack";
import { statusIcon, type StatusTone } from "./statusTokens";
import { cx } from "./cx";

const toneByVariant: Record<string, StatusTone> = {
    success: "success",
    error: "danger",
    warning: "warning",
    info: "info",
    default: "neutral",
};

const iconColor: Record<StatusTone, string> = {
    success: "text-success-600",
    danger: "text-danger-600",
    warning: "text-warning-600",
    info: "text-info-600",
    neutral: "text-foreground-500",
};

/**
 * Unified toast body for notistack. Registered once via SnackbarProvider
 * Components; every enqueueSnackbar call site stays unchanged.
 */
const AppToast = forwardRef<HTMLDivElement, CustomContentProps>(function AppToast(props, ref) {
    const { message, variant } = props;
    const tone = toneByVariant[variant] ?? "neutral";

    return (
        <SnackbarContent
            ref={ref}
            role={tone === "danger" ? "alert" : "status"}
            className={cx(
                "!flex-nowrap items-center gap-2.5 rounded-full border border-divider",
                "bg-content1 py-2.5 pl-3.5 pr-5 shadow-large",
            )}
        >
            <span className={iconColor[tone]}>{statusIcon[tone]}</span>
            <span className="text-sm font-medium text-foreground">{message}</span>
        </SnackbarContent>
    );
});

export default AppToast;
