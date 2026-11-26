import type { ReactNode } from "react";
import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";

/**
 * The loading and failure faces every report section shares, so each section
 * only describes its content. A failure shows the server's reason — for a period
 * the server refuses, that reason is the fix.
 */
function ReportState({
    isPending,
    error,
    onRetry,
    what,
    skeletonClassName = "h-40",
    children,
}: Readonly<{
    isPending: boolean;
    error: Error | null;
    onRetry: () => void;
    /** What failed to load, e.g. "the profit report". */
    what: string;
    skeletonClassName?: string;
    children: ReactNode;
}>) {
    if (isPending) {
        return (
            <output aria-label={`Loading ${what}`} className="block">
                <Skeleton className={skeletonClassName} />
            </output>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-foreground-500">{error.message || `We couldn't load ${what}.`}</p>
                <Button size="sm" variant="secondary" onPress={onRetry}>
                    Try again
                </Button>
            </div>
        );
    }

    return <>{children}</>;
}

export default ReportState;
