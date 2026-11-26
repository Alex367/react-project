import type { ReactNode } from "react";
import SectionLabel from "@/components/ui/SectionLabel";

function SummaryField({
    children,
    title,
    bold = false,
}: Readonly<{
    children: ReactNode;
    title: string;
    bold?: boolean;
}>) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <SectionLabel as="span">{title}</SectionLabel>
            {bold ? (
                <span className="text-right text-base font-semibold tabular-nums text-foreground">{children}</span>
            ) : (
                <span className="text-base tabular-nums text-foreground">{children}</span>
            )}
        </div>
    );
}

export default SummaryField;
