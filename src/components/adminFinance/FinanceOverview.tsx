import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LuArrowRight, LuMinus, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import type * as api from "@/api/shared/schema";
import Card from "@/components/ui/Card";
import MoneyRow from "@/components/ui/MoneyRow";
import SectionLabel from "@/components/ui/SectionLabel";
import { cx } from "@/components/ui/cx";
import { routes } from "@/config/routes";
import { useFinanceProfit, useFinanceSummary } from "@/hooks/useOwnerFinance";
import type { ReportPeriod } from "@/service/OwnerService";
import { formatDate } from "@/util/DateTimeUtils";
import { BUSINESS_CURRENCY, formatAmount } from "./financeFormat";
import { autoGranularity } from "./financePeriod";
import FinanceTrendChart from "./FinanceTrendChart";
import ReportState from "./ReportState";

/** How a figure moved against the same-length period before it; an arrow and a sign carry it, not colour alone. */
function Change({ current, previous }: Readonly<{ current: string; previous: string }>) {
    const now = Number(current);
    const before = Number(previous);

    if (before === 0) {
        return <p className="text-xs text-foreground-500">Nothing in the previous period</p>;
    }

    const percent = Math.round(((now - before) / Math.abs(before)) * 100);
    let Icon = LuMinus;
    if (percent > 0) Icon = LuTrendingUp;
    if (percent < 0) Icon = LuTrendingDown;

    return (
        <p
            className={cx(
                "flex items-center gap-1 text-xs font-medium",
                percent > 0 && "text-success-700",
                percent < 0 && "text-danger-700",
                percent === 0 && "text-foreground-500",
            )}
        >
            <Icon aria-hidden className="h-4 w-4" />
            {percent > 0 ? "+" : ""}
            {percent}% vs previous period
        </p>
    );
}

function Kpi({ label, amount, children }: Readonly<{ label: string; amount: string; children?: ReactNode }>) {
    return (
        <Card className="flex flex-col gap-2 p-5">
            <SectionLabel>{label}</SectionLabel>
            <p className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">{formatAmount(amount)}</p>
            {children}
        </Card>
    );
}

function Kpis({
    summary,
    profit,
}: Readonly<{ summary: api.FinanceSummaryResponseDto; profit: api.FinanceProfitResponseDto }>) {
    const previous = summary.previousPeriod;

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Billed" amount={summary.accrued}>
                <Change current={summary.accrued} previous={previous.accrued} />
            </Kpi>
            <Kpi label="Collected" amount={summary.collected}>
                <Change current={summary.collected} previous={previous.collected} />
                <Link
                    to={routes.employeeAdminUnpaidOrders()}
                    className="inline-flex min-h-11 items-center gap-1 self-start text-xs font-medium text-foreground underline-offset-4 hover:underline"
                >
                    Unpaid orders <LuArrowRight aria-hidden className="h-4 w-4" />
                </Link>
            </Kpi>
            <Kpi label="Profit" amount={profit.profit}>
                <p className="text-xs text-foreground-500">Collected, plus withheld deposits, minus expenses</p>
            </Kpi>
            <Kpi label="Expenses" amount={profit.expenses}>
                <p className="text-xs text-foreground-500">Recorded for this period</p>
            </Kpi>
        </div>
    );
}

/**
 * The period at a glance: the headline figures, how billing and cash moved over
 * it, and how the profit is made up. Billing books a whole order on the day it
 * is placed, so the trend has spikes on busy days; profit counts money only once
 * it is received, and the fleet is not depreciated, so units bought stand beside it.
 */
function FinanceOverview({ period }: Readonly<{ period: ReportPeriod }>) {
    const granularity = autoGranularity(period);
    const summary = useFinanceSummary(period, granularity);
    const profit = useFinanceProfit(period);

    return (
        <div className="space-y-6">
            <ReportState
                isPending={summary.isPending || profit.isPending}
                error={summary.error ?? profit.error}
                onRetry={() => {
                    void summary.refetch();
                    void profit.refetch();
                }}
                what="the headline figures"
                skeletonClassName="h-32"
            >
                {summary.data && profit.data && <Kpis summary={summary.data} profit={profit.data} />}
            </ReportState>

            <Card className="p-5 sm:p-6">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">Billed and collected</h2>
                    {summary.data && (
                        <p className="text-xs text-foreground-500">
                            Previous period: {formatDate(summary.data.previousPeriod.from)} —{" "}
                            {formatDate(summary.data.previousPeriod.to)}
                        </p>
                    )}
                </div>
                <p className="mb-4 text-xs text-foreground-500">
                    An order is billed on the day it is placed, an extension on the day it is made, and a cancellation
                    is taken back on the day it happens — so busy days show as spikes.
                </p>
                <ReportState
                    isPending={summary.isPending}
                    error={summary.error}
                    onRetry={() => void summary.refetch()}
                    what="the trend"
                    skeletonClassName="h-[320px]"
                >
                    {summary.data && <FinanceTrendChart series={summary.data.series} granularity={granularity} />}
                </ReportState>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="p-5 sm:p-6">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">Profit</h2>
                    <div className="mt-4">
                        <ReportState
                            isPending={profit.isPending}
                            error={profit.error}
                            onRetry={() => void profit.refetch()}
                            what="the profit report"
                            skeletonClassName="h-28"
                        >
                            {profit.data && (
                                <dl className="max-w-sm space-y-2">
                                    <MoneyRow
                                        label="Collected"
                                        amount={profit.data.collected}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <MoneyRow
                                        label="Withheld deposits"
                                        amount={profit.data.withheldIncome}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <MoneyRow
                                        label="Expenses"
                                        amount={(-BigInt(profit.data.expenses)).toString()}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <div className="border-t border-divider pt-2">
                                        <MoneyRow
                                            label="Profit"
                                            amount={profit.data.profit}
                                            currency={BUSINESS_CURRENCY}
                                            emphasized
                                        />
                                    </div>
                                    <MoneyRow
                                        label="Units bought"
                                        amount={(-BigInt(profit.data.equipmentPurchases)).toString()}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <div className="border-t border-divider pt-2">
                                        <MoneyRow
                                            label="Net after purchases"
                                            amount={profit.data.netAfterEquipment}
                                            currency={BUSINESS_CURRENCY}
                                        />
                                    </div>
                                </dl>
                            )}
                        </ReportState>
                    </div>
                    <p className="mt-4 text-xs text-foreground-500">
                        Rental payments count when they are received. Units bought are dated by their purchase date and
                        shown after the profit, not in it; each unit&apos;s payback is on the Units tab.
                    </p>
                </Card>

                <Card className="p-5 sm:p-6">
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">Deposits</h2>
                    <div className="mt-4">
                        <ReportState
                            isPending={summary.isPending}
                            error={summary.error}
                            onRetry={() => void summary.refetch()}
                            what="the deposits"
                            skeletonClassName="h-28"
                        >
                            {summary.data && (
                                <dl className="max-w-sm space-y-2">
                                    <MoneyRow
                                        label="Received"
                                        amount={summary.data.depositsReceived}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <MoneyRow
                                        label="Returned"
                                        amount={summary.data.depositsReturned}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                    <MoneyRow
                                        label="Withheld"
                                        amount={summary.data.depositsWithheld}
                                        currency={BUSINESS_CURRENCY}
                                    />
                                </dl>
                            )}
                        </ReportState>
                    </div>
                    <p className="mt-4 text-xs text-foreground-500">
                        The client&apos;s deposit is never income; only the withheld part counts toward profit.
                    </p>
                </Card>
            </div>
        </div>
    );
}

export default FinanceOverview;
