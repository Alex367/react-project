import { usePreReserveState } from "@/context/usePreReserveState";
import { formatTimeLeft } from "@/util/GlobalFunctions";
import { IoTimeOutline } from "react-icons/io5";
import { cx } from "@/components/ui/cx";

const FIVE_MINUTES = 5 * 60 * 1000;

/** Countdown strip shared by the cart and checkout headers. */
function PreReserveTimer() {
    const { timeLeft } = usePreReserveState();

    const isLastFiveMinutes = timeLeft > 0 && timeLeft <= FIVE_MINUTES;

    return (
        <output
            title="Your pre-reservation expires when this countdown runs out"
            className={cx(
                "flex h-11 w-full items-center justify-center gap-2 rounded-medium border px-3",
                "whitespace-nowrap text-sm font-medium tabular-nums",
                isLastFiveMinutes
                    ? "border-danger-200 bg-danger-50 text-danger-700"
                    : "border-divider bg-content2 text-foreground-600",
            )}
        >
            <IoTimeOutline aria-hidden className="h-4 w-4 shrink-0" />
            <span>Expires in {formatTimeLeft(timeLeft)}</span>
        </output>
    );
}

export default PreReserveTimer;
