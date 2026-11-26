import { useEffect, useState } from "react";
import { Popover, PopoverContent } from "@heroui/react";
import Calendar from "./Calendar";
import Properties from "@/config/properties";
import { useDateContext } from "@/context/useDateContext";
import DurationSelectorPopover from "./DurationSelectorPopover";
import { useCartContext } from "@/context/useCartContext";

function DurationSelector() {
    const [open, setOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const { startDate, endDate, clearDates } = useDateContext();
    const { cartEntries, clearCart } = useCartContext();

    const timeZone = Properties.business.timezone;

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    function popoverHandler() {
        setOpen((prev) => !prev);
    }

    return (
        <Popover className="mt-2" placement="bottom" isOpen={open} onOpenChange={popoverHandler}>
            <DurationSelectorPopover startDate={startDate} endDate={endDate} />
            <PopoverContent className="w-auto max-w-[calc(100vw-1rem)] rounded-large border border-default-100 px-3 shadow-medium md:min-w-[350px] md:px-4">
                <div className="overflow-x-auto py-6 md:pl-4">
                    <Calendar
                        timeZone={timeZone}
                        clearDates={clearDates}
                        startDate={startDate}
                        endDate={endDate}
                        numberOfMonths={isMobile ? 1 : 2}
                        cartEntries={cartEntries}
                        clearCart={clearCart}
                    />
                </div>
            </PopoverContent>
        </Popover>
    );
}

export default DurationSelector;
