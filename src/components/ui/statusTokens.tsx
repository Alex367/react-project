import type { ReactNode } from "react";
import {
    IoAlertCircleOutline,
    IoCheckmarkCircleOutline,
    IoInformationCircleOutline,
    IoWarningOutline,
} from "react-icons/io5";

export type StatusTone = "info" | "success" | "warning" | "danger" | "neutral";

/** Shared "tinted bg + dark text + border + icon" sets for statuses (see docs/Design.md). */
export const statusSurface: Record<StatusTone, string> = {
    info: "bg-info-50 text-info-700 border-info-200",
    success: "bg-success-50 text-success-700 border-success-200",
    warning: "bg-warning-50 text-warning-700 border-warning-200",
    danger: "bg-danger-50 text-danger-700 border-danger-200",
    neutral: "bg-content2 text-foreground-600 border-default-200",
};

export const statusIcon: Record<StatusTone, ReactNode> = {
    info: <IoInformationCircleOutline aria-hidden className="h-5 w-5 shrink-0" />,
    success: <IoCheckmarkCircleOutline aria-hidden className="h-5 w-5 shrink-0" />,
    warning: <IoWarningOutline aria-hidden className="h-5 w-5 shrink-0" />,
    danger: <IoAlertCircleOutline aria-hidden className="h-5 w-5 shrink-0" />,
    neutral: <IoInformationCircleOutline aria-hidden className="h-5 w-5 shrink-0" />,
};
