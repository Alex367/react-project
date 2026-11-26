import { IoCheckmark } from "react-icons/io5";
import Badge from "@/components/ui/Badge";
import { cx } from "@/components/ui/cx";

function CheckoutItemsHeader({
    index,
    title,
    label,
    valid,
}: Readonly<{
    index: number;
    title: string;
    label?: string;
    valid?: boolean | string;
}>) {
    return (
        <div className="flex w-full items-center justify-between gap-2 pr-2">
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={cx(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        valid ? "bg-success-600 text-success-foreground" : "bg-content2 text-foreground-500",
                    )}
                >
                    {valid ? <IoCheckmark aria-label="Completed" className="h-4 w-4" /> : index}
                </span>
                <span className="truncate text-base font-semibold text-foreground">{title}</span>
            </div>
            {label && (
                <Badge tone={valid ? "success" : "neutral"} className="hidden max-w-[220px] truncate sm:flex">
                    {label}
                </Badge>
            )}
        </div>
    );
}

export default CheckoutItemsHeader;
