import type { OrderExtensionProps } from "./orderTypes";
import AppModal from "@/components/ui/AppModal";
import { HiOutlineCalendar } from "react-icons/hi";
import { Divider } from "@heroui/react";
import ClientOrderExtensionCalendar from "./ClientOrderExtensionCalendar";
import { useEffect, useState } from "react";

type LegendItem = { key: string; label: string; color?: string; sample?: string };

const CALENDAR_LEGEND: LegendItem[] = [
    { key: "current", label: "Current rental period", color: "bg-info-500" },
    { key: "possible", label: "Available extension period", color: "bg-default-400" },
];

function ClientOrderExtend({
    onClose,
    orderStartDate,
    orderEndDate,
    maxExtensionEndDate,
    orderNumber,
}: Readonly<OrderExtensionProps>) {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <AppModal isOpen onClose={onClose} size="3xl" title="Extend Rental">
            <div className="flex flex-col">
                <div className="mb-4 flex flex-wrap justify-between gap-2">
                    <div className="flex flex-wrap gap-3">
                        {CALENDAR_LEGEND.map((c) => (
                            <span key={c.key} className="inline-flex items-center gap-2 text-sm text-foreground-600">
                                <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${c.color}`} />
                                {c.label}
                            </span>
                        ))}
                    </div>
                    <HiOutlineCalendar className="hidden text-lg text-foreground-400 sm:block" />
                </div>

                <Divider className="mb-6" />

                <ClientOrderExtensionCalendar
                    orderStartDate={orderStartDate}
                    orderEndDate={orderEndDate}
                    maxExtensionEndDate={maxExtensionEndDate}
                    orderNumber={orderNumber}
                    onClose={onClose}
                    numberOfMonths={isMobile ? 1 : 2}
                />
            </div>
        </AppModal>
    );
}

export default ClientOrderExtend;
