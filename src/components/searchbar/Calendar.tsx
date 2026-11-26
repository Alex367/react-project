import { useState } from "react";
import { DayPicker, TZDate } from "react-day-picker";
import "react-day-picker/style.css";
import { FIRST_DAY_OF_WEEK, NON_WORKING_DAYS_OF_WEEK } from "@/util/DateTimeUtils";
import CalendarButton from "./CalendarButton";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { useConfirmedPlanContext } from "@/context/useConfirmedPlanContext";
import type { CartEntry } from "@/context/CartContext";

interface CalendarProps {
    timeZone: string;
    clearDates: () => void;
    startDate: string | null;
    endDate: string | null;
    numberOfMonths?: number;
    cartEntries: CartEntry[];
    clearCart: () => void;
}

/**
 * Sundays are closed. The strikethrough is what carries the meaning here: every day
 * is already dimmed as disabled, so opacity alone would say nothing. It inherits
 * `currentColor`, so it stays legible on a highlighted range too.
 */
const NON_WORKING_MODIFIERS = { nonWorking: { dayOfWeek: NON_WORKING_DAYS_OF_WEEK } };
const NON_WORKING_MODIFIER_CLASS_NAMES = { nonWorking: "line-through text-default-400" };

const CLASS_NAMES = {
    today: "text-primary",
    chevron: "bg-transparent",
    range_middle: "bg-info-500 !text-info-foreground",
    selected: "bg-info-500",
    day_button: "flex items-center justify-center h-full w-full",
    range_start: "!text-info-foreground rounded-l-full",
    range_end: "!text-info-foreground rounded-r-full",
    dropdown_root: "text-base",
    month_grid: "!w-full",
    caption_label: "border-0 outline-none inline-flex items-center",
    dropdowns: "inline-flex items-center gap-3 font-medium text-default-800 font-semibold",
};

/**
 * A read-only view of the chosen rental period: every day is disabled, and the
 * dates themselves are picked in the pricing modal. Only the reset button acts.
 */
function Calendar({
    timeZone,
    clearDates,
    startDate,
    endDate,
    numberOfMonths,
    cartEntries,
    clearCart,
}: Readonly<CalendarProps>) {
    const today = TZDate.tz(timeZone);

    const [month, setMonth] = useState(today);

    const { clearPreReservation } = useClearPreReservation();
    const { clearPreReserve } = usePreReserveActions();
    const { resetConfirmedPlan } = useConfirmedPlanContext();

    function resetHandler() {
        if (cartEntries.length !== 0) {
            clearPreReservation(undefined, {
                onSuccess: () => {
                    clearPreReserve();
                    clearDates();
                    clearCart();
                },
            });
        } else {
            clearDates();
        }

        resetConfirmedPlan();
    }

    function getSelectedRange() {
        if (!startDate) return undefined;
        return { from: new Date(startDate), to: endDate ? new Date(endDate) : undefined };
    }

    return (
        <>
            <DayPicker
                mode={"range"}
                defaultMonth={today}
                disabled={true}
                month={month}
                timeZone={timeZone}
                onMonthChange={(month) => setMonth(new TZDate(month, timeZone))}
                numberOfMonths={numberOfMonths}
                navLayout="around"
                weekStartsOn={FIRST_DAY_OF_WEEK}
                captionLayout="dropdown-months"
                startMonth={today}
                selected={getSelectedRange()}
                classNames={CLASS_NAMES}
                modifiers={NON_WORKING_MODIFIERS}
                modifiersClassNames={NON_WORKING_MODIFIER_CLASS_NAMES}
                min={1}
            />
            <CalendarButton setMonth={setMonth} today={today} resetHandler={resetHandler} />
        </>
    );
}

export default Calendar;
