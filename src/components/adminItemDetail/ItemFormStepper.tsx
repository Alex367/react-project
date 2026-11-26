import { HiOutlineCheck } from "react-icons/hi";
import { cx } from "@/components/ui/cx";

const DEFAULT_STEPS = [
    { id: 1, label: "Item details" },
    { id: 2, label: "Upload images" },
];

/**
 * Progress header for the create/update item modals.
 * Narrow screens show only the current step's label so the row never wraps.
 */
function ItemFormStepper({
    step,
    steps = DEFAULT_STEPS,
}: Readonly<{
    step: number;
    steps?: { id: number; label: string }[];
}>) {
    return (
        <ol className="flex items-center gap-2 sm:gap-3">
            {steps.map((item, index) => {
                const isDone = step > item.id;
                const isCurrent = step === item.id;

                return (
                    <li key={item.id} className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <span
                            aria-hidden
                            className={cx(
                                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                                "transition-colors",
                                isDone && "border-primary bg-primary text-primary-foreground",
                                isCurrent && "border-default-300 bg-content2 text-foreground",
                                !isDone && !isCurrent && "border-default-200 bg-content2 text-foreground-400",
                            )}
                        >
                            {isDone ? <HiOutlineCheck className="h-4 w-4" /> : item.id}
                        </span>

                        <span
                            className={cx(
                                "truncate text-sm font-medium",
                                isCurrent ? "text-foreground" : "text-foreground-500",
                                // Off-step labels are dropped on narrow screens to keep one line.
                                !isCurrent && "hidden sm:inline",
                            )}
                        >
                            <span className="sr-only">{`Step ${item.id} of ${steps.length}: `}</span>
                            {item.label}
                        </span>

                        {index < steps.length - 1 && (
                            <span aria-hidden className="h-px w-6 shrink-0 bg-default-200 sm:w-10" />
                        )}
                    </li>
                );
            })}
        </ol>
    );
}

export default ItemFormStepper;
