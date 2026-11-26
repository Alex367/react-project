import { LuCheck, LuCircleX, LuFlag, LuPackage, LuRotateCcw, LuTruck } from "react-icons/lu";
import ClientOrderProgressItem from "./ClientOrderProgressItem";
import Card from "@/components/ui/Card";

const ORDER_FLOW = [
    { key: "PLACED", label: "Placed", Icon: LuCheck },
    { key: "DELIVERING", label: "Delivering", Icon: LuTruck },
    { key: "ACTIVE", label: "Active", Icon: LuPackage },
    { key: "RETURNING", label: "Returning", Icon: LuRotateCcw },
    { key: "COMPLETED", label: "Completed", Icon: LuFlag },
];

/** Fill widths per step so the bar ends centred on the current milestone. */
const DONE_WIDTHS = ["10%", "30%", "50%", "70%", "100%"];

function ClientOrderProgress({ status, isCancelled }: Readonly<{ status: string; isCancelled?: boolean }>) {
    const currentIndex = ORDER_FLOW.findIndex((s) => s.key === status?.toUpperCase());
    const activeIndex = currentIndex === -1 ? 0 : currentIndex;

    return (
        <Card className="p-6 sm:p-8">
            {isCancelled ? (
                <div className="flex min-h-32 flex-col items-center justify-center rounded-medium border border-danger-200 bg-danger-50 px-6 py-7 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full text-danger-600">
                        <LuCircleX size={28} strokeWidth={2.4} />
                    </div>

                    <h3 className="text-xs font-bold uppercase tracking-widest text-danger-700">Order was cancelled</h3>

                    <p className="mt-1 text-sm font-medium text-danger-700">
                        This order will not continue through the delivery process.
                    </p>
                </div>
            ) : (
                <div className="relative w-full">
                    <div className="absolute left-0 right-0 top-5 h-0.5 rounded-full bg-default-200" />
                    <div
                        className="absolute left-0 top-5 h-0.5 rounded-full bg-success-600 transition-[width] duration-slow"
                        style={{ width: DONE_WIDTHS[activeIndex] ?? "0%" }}
                    />
                    <div className="relative grid" style={{ gridTemplateColumns: `repeat(${ORDER_FLOW.length}, 1fr)` }}>
                        {ORDER_FLOW.map((step, index) => (
                            <ClientOrderProgressItem
                                key={step.key}
                                index={index}
                                step={step}
                                activeIndex={activeIndex}
                            />
                        ))}
                    </div>
                    <p className="mt-6 flex w-full items-center justify-center gap-2 rounded-medium border border-divider bg-content2 px-4 py-3 text-center text-sm text-foreground-600 sm:hidden">
                        <span>
                            <span>Current status:</span>
                            <span className="ml-1 font-medium capitalize text-foreground">
                                {status?.toLowerCase() ?? "—"}
                            </span>
                        </span>
                    </p>
                </div>
            )}
        </Card>
    );
}

export default ClientOrderProgress;
