import Button from "@/components/ui/Button";

import type { Dispatch, SetStateAction } from "react";
import type { TZDate } from "react-day-picker";

interface CalendarButtonProps {
    setMonth: Dispatch<SetStateAction<TZDate>>;
    today: TZDate;
    resetHandler?: () => void;
}

function CalendarButton({ setMonth, today }: Readonly<CalendarButtonProps>) {
    return (
        <>
            <div className="w-full h-px bg-default-200 mt-4" />
            <div className="flex justify-start gap-3 pt-4 items-center">
                <Button
                    variant="ghost"
                    size="sm"
                    onPress={() => setMonth(today)}
                    className="bg-primary/10 text-primary hover:bg-primary/20"
                >
                    Today
                </Button>

                <p className="text-xs text-default-400 font-normal ml-4 pl-4 border-l border-default-200">
                    The rental period <span className="block sm:inline">that suits your plans</span>
                </p>
            </div>
        </>
    );
}

export default CalendarButton;
