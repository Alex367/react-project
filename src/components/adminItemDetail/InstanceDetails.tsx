import type * as api from "@/api/shared/schema";
import { HiOutlineCalendar } from "react-icons/hi";
import AppModal from "@/components/ui/AppModal";
import { Chip, Divider } from "@heroui/react";
import InstanceDetailsCalendar from "./InstanceDetailsCalendar";
import { useEffect, useState } from "react";
import SectionLabel from "@/components/ui/SectionLabel";

const CALENDAR_LEGEND = [
    { key: "booked", label: "Booked", color: "bg-info-500" },
    { key: "pending", label: "Pending", color: "bg-warning-500" },
    { key: "maintenance", label: "Maintenance", color: "bg-danger-500" },
];

function InstanceDetails({
    onClose,
    instanceSerialNumber,
    unavailablePeriods,
}: Readonly<{
    onClose: () => void;
    instanceSerialNumber: string;
    unavailablePeriods?: api.ItemUnavailablePeriodResponseDto[] | null;
}>) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1100);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <AppModal isOpen onClose={onClose} size="2xl" title={instanceSerialNumber}>
            <div className="flex flex-col gap-4 overflow-y-auto px-7 pt-5 pb-7">
                <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <SectionLabel as="h3">Calendar</SectionLabel>
                        <HiOutlineCalendar className="text-default-400 text-lg" />
                    </div>

                    <div className="flex flex-wrap gap-2 mb-8">
                        {CALENDAR_LEGEND.map((c) => (
                            <Chip
                                key={c.key}
                                variant="flat"
                                className="bg-default-100"
                                startContent={<span className={`mx-1 h-2.5 w-2.5 rounded-full ${c.color}`} />}
                            >
                                <span className="text-xs font-medium">{c.label}</span>
                            </Chip>
                        ))}
                    </div>

                    <Divider className="mb-6" />

                    <InstanceDetailsCalendar
                        unavailablePeriods={unavailablePeriods}
                        numberOfMonths={isMobile ? 1 : 2}
                    />
                </div>
            </div>
        </AppModal>
    );
}

export default InstanceDetails;
