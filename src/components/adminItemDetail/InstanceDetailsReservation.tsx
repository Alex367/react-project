import type * as api from "@/api/shared/schema";
import { Chip } from "@heroui/react";
import { TbArrowBigRightFilled } from "react-icons/tb";
import { HiOutlineCalendar } from "react-icons/hi";
import SectionLabel from "@/components/ui/SectionLabel";
import { formatDate } from "@/util/DateTimeUtils";

const STATUS_STYLES = {
    BOOKED: {
        label: "Booked",
        dot: "bg-info-500",
        bar: "bg-info-500",
        chip: "bg-info-50 text-info-700",
        ring: "ring-info-500/20",
    },
    PENDING: {
        label: "Pending",
        dot: "bg-warning-500",
        bar: "bg-warning-500",
        chip: "bg-warning-500/10 text-warning-700",
        ring: "ring-warning-500/25",
    },
    MAINTENANCE: {
        label: "Maintenance",
        dot: "bg-danger-500",
        bar: "bg-danger-500",
        chip: "bg-danger-50 text-danger-700",
        ring: "ring-danger-500/20",
    },
};

function InstanceDetailsReservation({
    unavailablePeriods,
}: Readonly<{
    unavailablePeriods?: api.ItemUnavailablePeriodResponseDto[] | null;
}>) {
    return (
        <div className="w-full">
            <div className="mb-3 flex items-center justify-between">
                <SectionLabel as="h3">Reservations</SectionLabel>
                {(unavailablePeriods ?? []).length > 0 && (
                    <SectionLabel as="span">{(unavailablePeriods ?? []).length} total</SectionLabel>
                )}
            </div>

            {(unavailablePeriods ?? []).length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-large border border-dashed border-default-200 bg-default-50/50 px-4 py-10 text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-default-100">
                        <HiOutlineCalendar className="h-5 w-5 text-default-400" />
                    </div>
                    <SectionLabel>No reservations</SectionLabel>
                    <p className="text-xs text-default-500">Upcoming bookings will appear here.</p>
                </div>
            ) : (
                <ul className="flex flex-col gap-2">
                    {(unavailablePeriods ?? []).map((item: api.ItemUnavailablePeriodResponseDto, index: number) => {
                        const style =
                            (
                                STATUS_STYLES as Record<
                                    string,
                                    {
                                        label: string;
                                        dot: string;
                                        bar: string;
                                        chip: string;
                                        ring: string;
                                    }
                                >
                            )[item.status ?? ""] ?? STATUS_STYLES.BOOKED;
                        const isSingle =
                            new Date(item.startDate).toDateString() === new Date(item.endDate).toDateString();

                        return (
                            <li
                                key={`${item.status}-${item.startDate}-${item.endDate}-${index}`}
                                className={`group relative flex items-center gap-3 overflow-hidden rounded-medium bg-default-50 pl-4 pr-3 py-3 ring-1 ${style.ring} transition`}
                            >
                                <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} aria-hidden />

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <div className="truncate text-sm font-semibold text-default-800 uppercase">
                                            {isSingle ? (
                                                formatDate(item.startDate)
                                            ) : (
                                                <div className="flex flex-col gap-2 items-center md:flex-row">
                                                    <span>{formatDate(item.startDate)}</span>
                                                    <TbArrowBigRightFilled className="text-default-400 transform rotate-0 md:rotate-90 lg:rotate-0" />
                                                    <span>{formatDate(item.endDate)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <Chip
                                    variant="flat"
                                    className="bg-default-100"
                                    startContent={<span className={`mx-1 h-2.5 w-2.5 rounded-full ${style.dot}`} />}
                                >
                                    <span className="text-xs font-medium">{style.label}</span>
                                </Chip>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default InstanceDetailsReservation;
