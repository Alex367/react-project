import type { IconType } from "react-icons";
import { cx } from "@/components/ui/cx";

const COMPLETED_INDEX = 4;

function ClientOrderProgressItem({
    index,
    step,
    activeIndex,
}: Readonly<{
    index: number;
    step: { label: string; key?: string; Icon: IconType };
    activeIndex: number;
}>) {
    const { Icon } = step;
    const done = index < activeIndex;
    const current = index === activeIndex;
    const isCompleted = activeIndex === COMPLETED_INDEX;

    let circleStyles: string;
    if (done || isCompleted) {
        circleStyles = "bg-success-600 text-success-foreground";
    } else if (current) {
        circleStyles = "bg-content1 text-success-600 ring-2 ring-success-600";
    } else {
        circleStyles = "bg-content1 text-foreground-400 ring-2 ring-default-200";
    }

    return (
        <div key={step.key} className="flex flex-col items-center">
            <div
                className={cx(
                    "z-10 mb-2 flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                    circleStyles,
                )}
            >
                <Icon size={18} strokeWidth={2.2} />
            </div>
            <p
                className={cx(
                    "hidden text-sm sm:block",
                    current ? "font-semibold text-foreground" : "font-medium text-foreground-500",
                )}
            >
                {step.label}
            </p>
        </div>
    );
}

export default ClientOrderProgressItem;
