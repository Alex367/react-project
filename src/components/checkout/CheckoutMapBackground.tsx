import { FaCheck, FaCompass, FaExclamationTriangle, FaMapPin } from "react-icons/fa";
import { cx } from "@/components/ui/cx";

/** Decorative map stand-in shown until the client picks a delivery pin. */
function CheckoutMapBackground({ address }: Readonly<{ address: string }>) {
    return (
        <div className="relative overflow-hidden rounded-medium border border-divider">
            <div
                className="relative h-[140px] w-full bg-content3"
                style={{
                    // Theme variables keep the fake map readable in both themes.
                    backgroundImage:
                        "repeating-linear-gradient(0deg, hsl(var(--heroui-default-400) / 0.25) 0 1px, transparent 1px 28px)," +
                        " repeating-linear-gradient(90deg, hsl(var(--heroui-default-400) / 0.25) 0 1px, transparent 1px 28px)," +
                        " radial-gradient(circle at 25% 70%, hsl(var(--heroui-success-300) / 0.4) 0 60px, transparent 61px)," +
                        " radial-gradient(circle at 75% 30%, rgb(var(--eq-info-200) / 0.5) 0 80px, transparent 81px)",
                }}
            >
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-content1 opacity-70" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[110%]">
                    <div className="relative flex flex-col items-center">
                        <div
                            className={cx(
                                "flex h-9 w-9 items-center justify-center rounded-full ring-4 ring-content1 shadow-medium",
                                address
                                    ? "bg-success-600 text-success-foreground"
                                    : "bg-primary text-primary-foreground",
                            )}
                        >
                            <FaMapPin className="h-4 w-4" />
                        </div>
                        <div
                            className={cx("mt-1 h-2 w-2 rounded-full", address ? "bg-success-600/30" : "bg-primary/30")}
                        />
                    </div>
                </div>
                <div
                    className={cx(
                        "absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-content1/95 px-2.5 py-1",
                        "text-xs font-semibold shadow-small",
                        address ? "text-success-700" : "text-warning-700",
                    )}
                >
                    {address ? <FaCheck className="h-3 w-3" /> : <FaExclamationTriangle className="h-3 w-3" />}
                    {address ? "Location set" : "Location required"}
                </div>
            </div>

            <div className="flex items-start gap-3 border-t border-divider bg-content1 p-4">
                <div
                    className={cx(
                        "flex h-9 w-9 flex-none items-center justify-center rounded-medium",
                        address ? "bg-content2 text-foreground-600" : "bg-primary/10 text-foreground",
                    )}
                >
                    <FaCompass className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="m-0 text-sm font-semibold text-foreground">
                        {address ? "Delivery location set" : "No delivery address yet"}
                    </p>
                    <p className="text-sm text-foreground-500">{address || "Drop a pin on the map"}</p>
                </div>
            </div>
        </div>
    );
}

export default CheckoutMapBackground;
