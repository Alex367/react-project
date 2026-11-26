import { useState } from "react";
import { Select, SelectItem } from "@heroui/react";
import type * as api from "@/api/shared/schema";
import Card from "@/components/ui/Card";
import { cx } from "@/components/ui/cx";
import { useFinanceBreakdown } from "@/hooks/useOwnerFinance";
import type { ReportPeriod } from "@/service/OwnerService";
import { DIMENSION_LABELS, breakdownKeyLabel, formatAmount } from "./financeFormat";
import ReportState from "./ReportState";

const DIMENSIONS = Object.entries(DIMENSION_LABELS) as [api.FinanceDimensionEnum, string][];

function BreakdownRows({ breakdown }: Readonly<{ breakdown: api.FinanceBreakdownResponseDto }>) {
    const total = breakdown.rows.reduce((sum, row) => sum + Math.max(Number(row.amount), 0), 0);

    if (breakdown.rows.length === 0) {
        return (
            <p className="py-6 text-sm text-foreground-500">
                {breakdown.dimension === "PAYMENT_METHOD"
                    ? "No payments in this period."
                    : "Nothing billed in this period."}
            </p>
        );
    }

    return (
        <ul className="space-y-4">
            {breakdown.rows.map((row) => {
                const amount = Number(row.amount);
                // Reversals can leave a slice below zero; it keeps its row but gets no bar.
                const share = total > 0 ? Math.max(amount, 0) / total : 0;

                return (
                    <li key={row.key}>
                        <div className="flex items-baseline justify-between gap-4 text-sm">
                            <span className="min-w-0 break-words text-foreground">
                                {breakdownKeyLabel(breakdown.dimension, row.key)}
                            </span>
                            <span className="shrink-0 whitespace-nowrap tabular-nums">
                                <span
                                    className={cx("font-semibold", amount < 0 ? "text-danger-600" : "text-foreground")}
                                >
                                    {formatAmount(row.amount)}
                                </span>
                                <span className="ml-2 text-xs text-foreground-500">{Math.round(share * 100)}%</span>
                            </span>
                        </div>
                        <div aria-hidden className="mt-1.5 h-2 rounded-full bg-content2">
                            <div className="h-2 rounded-full bg-foreground" style={{ width: `${share * 100}%` }} />
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

/** Where the period's money came from, one dimension at a time, largest slice first. */
function FinanceBreakdown({ period }: Readonly<{ period: ReportPeriod }>) {
    const [dimension, setDimension] = useState<api.FinanceDimensionEnum>("CATEGORY");
    const breakdown = useFinanceBreakdown(period, dimension);

    return (
        <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">Breakdown</h2>
                    <p className="mt-1 text-xs text-foreground-500">
                        {dimension === "PAYMENT_METHOD"
                            ? "Rental payments received, by how they were paid. Deposits are not included."
                            : "Rental, delivery and installation billed in the period. Deposits are not included."}
                    </p>
                </div>
                <Select
                    label="Split by"
                    labelPlacement="outside"
                    selectedKeys={[dimension]}
                    onSelectionChange={(keys) => {
                        const selected = Array.from(keys)[0];
                        if (typeof selected === "string" && selected in DIMENSION_LABELS) {
                            setDimension(selected as api.FinanceDimensionEnum);
                        }
                    }}
                    disallowEmptySelection
                    className="sm:w-56"
                >
                    {DIMENSIONS.map(([value, label]) => (
                        <SelectItem key={value}>{label}</SelectItem>
                    ))}
                </Select>
            </div>

            <div className="mt-6">
                <ReportState
                    isPending={breakdown.isPending}
                    error={breakdown.error}
                    onRetry={() => void breakdown.refetch()}
                    what="the breakdown"
                >
                    {breakdown.data && <BreakdownRows breakdown={breakdown.data} />}
                </ReportState>
            </div>
        </Card>
    );
}

export default FinanceBreakdown;
