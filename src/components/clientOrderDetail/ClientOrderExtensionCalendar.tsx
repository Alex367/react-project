import { DayPicker } from "react-day-picker";
import { useState } from "react";
import Properties from "@/config/properties";
import { Divider } from "@heroui/react";
import Button from "@/components/ui/Button";
import { FIRST_DAY_OF_WEEK, NON_WORKING_DAYS_OF_WEEK, covertToUtcZ, formatDate } from "@/util/DateTimeUtils";
import { useExtendRentalClientOrder } from "@/hooks/useExtendRentalClientOrder";
import { LuInfo } from "react-icons/lu";
import type { OrderExtensionProps } from "./orderTypes";

function toDate(value: string | Date | null | undefined) {
    if (!value) return undefined;

    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
}

function addOneDay(orderEndDate: string | Date) {
    const date = new Date(orderEndDate);
    date.setUTCDate(date.getUTCDate() + 1);
    return date;
}

function getDaysBetween(date1: string | Date, date2: string | Date) {
    const start = new Date(date1);
    const end = new Date(date2);

    const msPerDay = 24 * 60 * 60 * 1000;

    return Math.round((start.getTime() - end.getTime()) / msPerDay);
}

function ClientOrderExtensionCalendar({
    orderStartDate,
    orderEndDate,
    maxExtensionEndDate,
    numberOfMonths = 1,
    orderNumber,
    onClose,
}: Readonly<OrderExtensionProps & { numberOfMonths?: number }>) {
    const startDate = toDate(orderStartDate);
    const endDate = toDate(orderEndDate);
    const maxEndDate = toDate(maxExtensionEndDate);
    const possibleStartDate = addOneDay(orderEndDate);

    const [month, setMonth] = useState(startDate);
    const [selectedDate, setSelectedDate] = useState<string | undefined>(undefined);

    const { extendRentalClientOrder } = useExtendRentalClientOrder();

    if (!startDate || !endDate || !maxEndDate || !possibleStartDate) {
        return null;
    }

    const isBookedSingle = startDate.toDateString() === endDate.toDateString();
    const isPossibleSingle = possibleStartDate.toDateString() === maxEndDate.toDateString();

    function handleSelect(date: Date | undefined) {
        if (!date) return;

        const convertedFrom = covertToUtcZ(date);
        setSelectedDate(convertedFrom);
    }

    function confirmHandler() {
        const days = getDaysBetween(selectedDate ?? orderEndDate, orderEndDate);
        extendRentalClientOrder(
            { orderNumber, extraDays: days },
            {
                onSuccess: async () => {
                    onClose?.();
                },
            },
        );
    }

    return (
        <div className="flex flex-col items-center w-full h-full">
            <div className="min-h-96 w-full h-full flex justify-center items-start">
                <DayPicker
                    animate
                    mode="single"
                    selected={toDate(selectedDate)}
                    onSelect={handleSelect}
                    month={month}
                    onMonthChange={setMonth}
                    defaultMonth={startDate}
                    startMonth={startDate}
                    endMonth={maxEndDate}
                    numberOfMonths={numberOfMonths}
                    navLayout="around"
                    weekStartsOn={FIRST_DAY_OF_WEEK}
                    captionLayout="dropdown-months"
                    timeZone={Properties.business.timezone}
                    disabled={[
                        { before: possibleStartDate },
                        { after: maxEndDate },
                        { dayOfWeek: NON_WORKING_DAYS_OF_WEEK },
                    ]}
                    modifiers={{
                        booked: !isBookedSingle ? [{ from: startDate, to: endDate }] : [],
                        bookedStart: [startDate],
                        bookedEnd: [endDate],
                        bookedSingle: isBookedSingle ? [startDate] : [],

                        possible: !isPossibleSingle ? [{ from: possibleStartDate, to: maxEndDate }] : [],
                        possibleStart: [possibleStartDate],
                        possibleEnd: [maxEndDate],
                        possibleSingle: isPossibleSingle ? [possibleStartDate] : [],

                        nonWorking: { dayOfWeek: NON_WORKING_DAYS_OF_WEEK },
                    }}
                    modifiersClassNames={{
                        booked: "bg-info-500 !text-info-foreground",
                        bookedStart: "bg-info-500 !text-info-foreground rounded-l-full",
                        bookedEnd: "bg-info-500 !text-info-foreground rounded-r-full",
                        bookedSingle: "bg-info-500 !text-info-foreground rounded-full",

                        possible: "bg-default-200 text-foreground",
                        possibleStart: "bg-default-200 text-foreground rounded-l-full",
                        possibleEnd: "bg-default-200 text-foreground rounded-r-full",
                        possibleSingle: "bg-default-200 text-foreground rounded-full",

                        // Struck through rather than tinted: the day may still sit inside the
                        // booked or extendable band, it just cannot be the return date.
                        nonWorking: "line-through text-default-400",
                    }}
                    classNames={{
                        months: "flex flex-col md:flex-row gap-4 md:gap-6 justify-center",
                        month: "w-full min-w-0",
                        month_grid: "w-full",
                        today: "text-foreground",
                        chevron: "bg-transparent",
                        day_button: "flex items-center justify-center h-full w-full",
                        dropdown_root: "text-base",
                        caption_label: "border-0 outline-none inline-flex items-center",
                        dropdowns: "inline-flex items-center gap-3 font-medium text-default-800 font-semibold",
                        selected: "bg-primary text-primary-foreground",
                    }}
                />
            </div>

            <div className="w-full flex flex-col gap-4 pt-0 mb-6 sm:mb-4 sm:pt-4">
                <div className="flex flex-col gap-4 w-full items-center justify-between sm:flex-row sm:gap-0">
                    <div className="text-sm font-light">
                        Current end date: <span className="font-medium">{formatDate(endDate)}</span>
                    </div>

                    <div className="text-sm font-light">
                        New rental end date:{" "}
                        <span className="font-medium">{selectedDate ? formatDate(selectedDate) : "-"}</span>
                    </div>
                </div>
            </div>

            <Divider className="hidden sm:block" />

            <div className="w-full flex flex-col gap-6 justify-between items-center mt-2 sm:mt-4 sm:gap-4 sm:flex-row">
                <p className="flex items-center gap-2 text-sm font-light order-2 sm:order-1">
                    <LuInfo className="w-4 h-4 shrink-0" />
                    Click on calendar to select a new end date
                </p>
                <div className="flex justify-end items-center order-1 sm:order-2">
                    <Button size="md" isDisabled={!selectedDate} onPress={confirmHandler}>
                        Save dates
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default ClientOrderExtensionCalendar;
