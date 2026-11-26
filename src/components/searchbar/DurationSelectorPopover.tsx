import { Button, PopoverTrigger } from "@heroui/react";
import { PiCalendarDotsLight } from "react-icons/pi";
import { formatDayMonth } from "@/util/DateTimeUtils";

// Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
// own Button by reference, and a wrapper silently loses the onPress contract.

function DurationSelectorPopover({
    startDate,
    endDate,
}: Readonly<{ startDate: string | null; endDate: string | null }>) {
    function getDisplayText() {
        if (endDate) {
            return `${formatDayMonth(startDate)} – ${formatDayMonth(endDate)}`;
        }
        return "Rental Period";
    }

    return (
        <PopoverTrigger>
            <Button
                variant="flat"
                className="flex h-11 flex-1 items-center justify-center rounded-full border border-default-200
                bg-content1 px-4 text-sm shadow-small transition-shadow hover:shadow-medium sm:w-44 sm:flex-none"
            >
                <PiCalendarDotsLight className="text-lg text-foreground" />
                <span className="font-medium text-foreground">{getDisplayText()}</span>
            </Button>
        </PopoverTrigger>
    );
}

export default DurationSelectorPopover;
