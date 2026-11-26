import { useState } from "react";
import { DatePicker } from "@heroui/react";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { TbArrowBigRightFilled } from "react-icons/tb";
import { TZDate } from "react-day-picker";
import { fromDate, type DateValue } from "@internationalized/date";
import Properties from "@/config/properties";
import { differenceInCalendarDays } from "date-fns";
import { useDateContext } from "@/context/useDateContext";
import {
    covertToUtcZ,
    formatDate,
    isNonWorkingDay,
    isPastSameDayCutoff,
    toWorkingDay,
    toWorkingRange,
} from "@/util/DateTimeUtils";
import { useCartContext } from "@/context/useCartContext";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { useConfirmedPlanContext } from "@/context/useConfirmedPlanContext";
import SectionLabel from "@/components/ui/SectionLabel";

const timeZone = Properties.business.timezone;

/**
 * The earliest day a rental may start: today until the same-day cutoff, tomorrow after
 * it — and the Monday after that if either lands on a closed Sunday.
 */
function getTodayBaliStart() {
    const makassarTime = TZDate.tz(timeZone);
    if (!isPastSameDayCutoff(timeZone, makassarTime)) return toWorkingDay(makassarTime);

    return toWorkingDay(
        new TZDate(
            makassarTime.getFullYear(),
            makassarTime.getMonth(),
            makassarTime.getDate() + 1,
            0,
            0,
            0,
            0,
            timeZone,
        ),
    );
}

/** How long each pre-defined plan runs. A plan not listed here has no default range. */
const PLAN_DAYS: Record<string, number> = {
    weekly: Properties.business.planDays.week,
    monthly: Properties.business.planDays.month,
    twoMonths: 2 * Properties.business.planDays.month,
    threeMonths: 3 * Properties.business.planDays.month,
};

function getDefaultDates(isCustom: boolean, selectedPlan: string) {
    const planDays = isCustom ? undefined : PLAN_DAYS[selectedPlan];
    if (planDays === undefined) {
        return { startDate: null, endDate: null };
    }

    const { start, end } = toWorkingRange(getTodayBaliStart(), planDays);
    return { startDate: start, endDate: end };
}

const QUICK_SELECTORS = [
    { label: "1 week", days: Properties.business.planDays.week },
    { label: "2 weeks", days: 2 * Properties.business.planDays.week },
    { label: "1 month", days: Properties.business.planDays.month },
    { label: "2 months", days: 2 * Properties.business.planDays.month },
    { label: "3 months", days: 3 * Properties.business.planDays.month },
];

function calendarDateToTZDate(calendarDate: { toDate: (tz: string) => Date } | null) {
    if (!calendarDate) return null;
    const jsDate = calendarDate.toDate(timeZone);
    return new TZDate(jsDate, timeZone);
}

/** Greys Sunday out in the pickers. Read in Bali time, not the visitor's own zone. */
function isSundayUnavailable(calendarDate: DateValue) {
    return isNonWorkingDay(new TZDate(calendarDate.toDate(timeZone), timeZone));
}

function isRangeAlreadySelected(
    startDate: Date | null,
    endDate: Date | null,
    startDateContext: string | null,
    endDateContext: string | null,
): boolean {
    // A half-picked range can never match the stored one, so an incomplete
    // selection answers "no" instead of being converted.
    if (!startDate || !endDate) return false;

    return startDateContext === covertToUtcZ(startDate) && endDateContext === covertToUtcZ(endDate);
}

function getConfirmHint(isAlreadySelectedDates: boolean, isInvalidRange: boolean, isNonWorkingPick: boolean): string {
    if (isAlreadySelectedDates) return "The dates were already selected";
    if (isNonWorkingPick) return "Sunday is a non-working day — pick another day";
    if (isInvalidRange) return "";
    return "The dates will be added to your cart";
}

function PricingModal({ onClose, selectedPlan }: Readonly<{ onClose: () => void; selectedPlan: string }>) {
    const isCustom = selectedPlan === "custom";

    const { setDateRange, datesSelected, startDate: startDateContext, endDate: endDateContext } = useDateContext();
    const { cartEntries, clearCart } = useCartContext();
    const { clearPreReservation } = useClearPreReservation();
    const { clearPreReserve } = usePreReserveActions();
    const { changeConfirmedPlan } = useConfirmedPlanContext();

    const [startDate, setStartDate] = useState(() => getDefaultDates(isCustom, selectedPlan).startDate);
    const [endDate, setEndDate] = useState(() => getDefaultDates(isCustom, selectedPlan).endDate);

    const startDateValue = startDate ? fromDate(startDate, timeZone) : null;
    const endDateValue = endDate ? fromDate(endDate, timeZone) : null;

    const handleQuickSelect = (days: number) => {
        const { start, end } = toWorkingRange(getTodayBaliStart(), days);
        setStartDate(start);
        setEndDate(end);
    };

    const handleStartDateChange = (calendarDate: { toDate: (tz: string) => Date } | null) => {
        setStartDate(calendarDateToTZDate(calendarDate));
    };

    const handleEndDateChange = (calendarDate: { toDate: (tz: string) => Date } | null) => {
        setEndDate(calendarDateToTZDate(calendarDate));
    };

    function confirmDateHandler() {
        // The button is disabled without both dates; this also keeps the
        // conversion below off the null path if it is ever reached otherwise.
        if (!startDate || !endDate) return;

        const convertedFrom = covertToUtcZ(startDate);
        const convertedTo = covertToUtcZ(endDate);

        if (datesSelected && cartEntries.length !== 0) {
            clearPreReservation(undefined, {
                onSuccess: () => {
                    clearPreReserve();
                    setDateRange(convertedFrom, convertedTo, "quick");
                    clearCart();
                    onClose?.();
                },
            });
        } else {
            setDateRange(convertedFrom, convertedTo, "quick");
            onClose?.();
        }
        changeConfirmedPlan(selectedPlan);
    }

    const isAlreadySelectedDates = isRangeAlreadySelected(startDate, endDate, startDateContext, endDateContext);

    const daysBetween = startDate && endDate ? differenceInCalendarDays(endDate, startDate) : null;

    const isInvalidRange = daysBetween !== null && daysBetween <= 0;
    const daysLabel = isInvalidRange ? "Invalid rental period" : `${daysBetween ?? 0} days`;

    // The pickers grey Sunday out, but a date typed into the field's segments walks past
    // `isDateUnavailable` — so the confirm itself refuses a closed day too.
    const isNonWorkingPick =
        (startDate !== null && isNonWorkingDay(startDate)) || (endDate !== null && isNonWorkingDay(endDate));

    return (
        <AppModal isOpen onClose={onClose} title={isCustom ? "Pick your dates" : "Confirm dates"}>
            <div className="flex flex-col gap-x-6 gap-y-4">
                {isCustom && (
                    <div>
                        <SectionLabel>Quick selectors</SectionLabel>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {QUICK_SELECTORS.map(({ label, days }) => (
                                <button
                                    key={label}
                                    type="button"
                                    className="cursor-pointer select-none rounded-full border border-default-200
                                        bg-content1 px-3 py-1.5 text-xs font-medium text-foreground-600
                                        transition-colors hover:border-default-400 hover:text-foreground"
                                    onClick={() => handleQuickSelect(days)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-6">
                    <DatePicker
                        label="Start date"
                        labelPlacement="outside"
                        selectorButtonPlacement="end"
                        variant="bordered"
                        value={startDateValue}
                        onChange={handleStartDateChange}
                        firstDayOfWeek="mon"
                        isInvalid={false}
                        hideTimeZone
                        granularity="day"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                        minValue={fromDate(getTodayBaliStart(), timeZone)}
                        isDateUnavailable={isSundayUnavailable}
                    />
                    <DatePicker
                        label="End Date"
                        labelPlacement="outside"
                        selectorButtonPlacement="end"
                        variant="bordered"
                        value={endDateValue}
                        onChange={handleEndDateChange}
                        firstDayOfWeek="mon"
                        isInvalid={false}
                        hideTimeZone
                        granularity="day"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                        minValue={startDateValue}
                        isDateUnavailable={isSundayUnavailable}
                    />
                </div>

                <div>
                    <div className="input-field-label">Rental period</div>
                    <div className="mt-2 flex h-12 items-center justify-center gap-3 rounded-medium border border-default-200 bg-transparent px-4">
                        <span className="text-base font-medium tabular-nums text-foreground">
                            {startDate ? formatDate(startDate) : "—"}
                        </span>
                        <TbArrowBigRightFilled className="shrink-0 text-default-300" size={14} />
                        <span className="text-base font-medium tabular-nums text-foreground">
                            {endDate ? formatDate(endDate) : "—"}
                        </span>
                    </div>
                    <div className={`mt-2 flex justify-center ${daysBetween === null ? "invisible" : ""}`}>
                        <span className="inline-block text-xs font-medium text-foreground-500">{daysLabel}</span>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <Button
                        size="lg"
                        className="mt-4 w-full"
                        isDisabled={
                            !startDate || !endDate || isAlreadySelectedDates || isInvalidRange || isNonWorkingPick
                        }
                        onPress={confirmDateHandler}
                    >
                        {isAlreadySelectedDates ? "Dates already selected" : "Confirm dates"}
                    </Button>
                    <p className="p-0 text-center text-sm font-medium text-foreground-400">
                        {getConfirmHint(isAlreadySelectedDates, isInvalidRange, isNonWorkingPick)}
                    </p>
                </div>
            </div>
        </AppModal>
    );
}

export default PricingModal;
