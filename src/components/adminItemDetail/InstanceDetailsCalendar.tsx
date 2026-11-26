import type * as api from "@/api/shared/schema";
import type { CalendarBuckets } from "./itemDetailTypes";
import { DayPicker, TZDate } from "react-day-picker";
import Properties from "@/config/properties";
import { Divider } from "@heroui/react";
import Button from "@/components/ui/Button";
import { useState } from "react";
import InstanceDetailsReservation from "./InstanceDetailsReservation";
import { FIRST_DAY_OF_WEEK } from "@/util/DateTimeUtils";

function InstanceDetailsCalendar({
    unavailablePeriods = [],
    numberOfMonths,
}: Readonly<{
    unavailablePeriods?: api.ItemUnavailablePeriodResponseDto[] | null;
    numberOfMonths?: number;
}>) {
    const today = TZDate.tz(Properties.business.timezone);
    const [month, setMonth] = useState(today);

    const initial: CalendarBuckets = {
        booked: [],
        bookedStart: [],
        bookedEnd: [],
        bookedSingle: [],

        pending: [],
        pendingStart: [],
        pendingEnd: [],
        pendingSingle: [],

        maintenance: [],
        maintenanceStart: [],
        maintenanceEnd: [],
        maintenanceSingle: [],
    };

    const modifiers = (unavailablePeriods ?? []).reduce((acc, item) => {
        if (!item?.startDate || !item?.endDate || !item?.status) return acc;

        const from = new Date(item.startDate);
        const to = new Date(item.endDate);
        const isSingleDay = from.toDateString() === to.toDateString();

        switch (item.status) {
            case "BOOKED":
                if (isSingleDay) {
                    acc.bookedSingle.push(from);
                } else {
                    acc.booked.push({ from, to });
                    acc.bookedStart.push(from);
                    acc.bookedEnd.push(to);
                }
                break;

            case "PENDING":
                if (isSingleDay) {
                    acc.pendingSingle.push(from);
                } else {
                    acc.pending.push({ from, to });
                    acc.pendingStart.push(from);
                    acc.pendingEnd.push(to);
                }
                break;

            case "MAINTENANCE":
                if (isSingleDay) {
                    acc.maintenanceSingle.push(from);
                } else {
                    acc.maintenance.push({ from, to });
                    acc.maintenanceStart.push(from);
                    acc.maintenanceEnd.push(to);
                }
                break;

            default:
                break;
        }

        return acc;
    }, initial);

    return (
        <div className="flex flex-col items-center w-full h-full">
            <div className="min-h-96 w-full h-full flex justify-center items-start">
                <DayPicker
                    animate={true}
                    defaultMonth={today}
                    month={month}
                    timeZone={Properties.business.timezone}
                    onMonthChange={(m) => setMonth(TZDate.tz(Properties.business.timezone, m))}
                    numberOfMonths={numberOfMonths}
                    navLayout="around"
                    weekStartsOn={FIRST_DAY_OF_WEEK}
                    captionLayout="dropdown-months"
                    startMonth={today}
                    min={1}
                    modifiers={modifiers}
                    modifiersClassNames={{
                        booked: "bg-info-500 !text-info-foreground",
                        bookedStart: "bg-info-500 !text-info-foreground rounded-l-full",
                        bookedEnd: "bg-info-500 !text-info-foreground rounded-r-full",
                        bookedSingle: "bg-info-500 !text-info-foreground rounded-full",

                        pending: "bg-warning-500 !text-warning-foreground",
                        pendingStart: "bg-warning-500 !text-warning-foreground rounded-l-full",
                        pendingEnd: "bg-warning-500 !text-warning-foreground rounded-r-full",
                        pendingSingle: "bg-warning-500 !text-warning-foreground rounded-full",

                        maintenance: "bg-danger-500 !text-danger-foreground",
                        maintenanceStart: "bg-danger-500 !text-danger-foreground rounded-l-full",
                        maintenanceEnd: "bg-danger-500 !text-danger-foreground rounded-r-full",
                        maintenanceSingle: "bg-danger-500 !text-danger-foreground rounded-full",
                    }}
                    classNames={{
                        months: "flex flex-col md:flex-row gap-4 md:gap-6 justify-center",
                        month: "w-full min-w-0",
                        month_grid: "w-full",
                        today: "text-primary",
                        chevron: "bg-transparent",
                        day_button: "flex items-center justify-center h-full w-full",
                        dropdown_root: "text-base",
                        caption_label: "border-0 outline-none inline-flex items-center",
                        dropdowns: "inline-flex items-center gap-3 font-medium text-default-800 font-semibold",
                    }}
                />
            </div>

            <div className="w-full">
                <div className="flex justify-start items-center">
                    <Button
                        variant="ghost"
                        size="sm"
                        onPress={() => setMonth(today)}
                        className="bg-content2 text-foreground hover:bg-content3"
                    >
                        Today
                    </Button>
                </div>
            </div>

            <Divider className="mb-6 mt-6" />

            <InstanceDetailsReservation unavailablePeriods={unavailablePeriods} />
        </div>
    );
}

export default InstanceDetailsCalendar;
