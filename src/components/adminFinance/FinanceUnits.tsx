import { useState } from "react";
import type * as api from "@/api/shared/schema";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionLabel from "@/components/ui/SectionLabel";
import { useFinanceUnits } from "@/hooks/useOwnerFinance";
import { useOwnerFinanceActions } from "@/hooks/useOwnerFinanceActions";
import type { ReportPeriod } from "@/service/OwnerService";
import { formatDate } from "@/util/DateTimeUtils";
import { formatAmount, humanizeEnum } from "./financeFormat";
import ReportState from "./ReportState";
import UnitCostModal from "./UnitCostModal";

function Roi({ unit }: Readonly<{ unit: api.FinanceUnitDto }>) {
    if (unit.purchaseCost === undefined) {
        return <p className="text-sm text-foreground-500">No cost set</p>;
    }

    return (
        <div className="space-y-1">
            {/* The server leaves ROI out for a unit that cost nothing. Past 100% a unit has paid for itself. */}
            {unit.roiPercent === undefined ? (
                <p className="text-sm text-foreground-500">No ROI</p>
            ) : (
                <Badge tone={unit.roiPercent >= 100 ? "success" : "neutral"}>{unit.roiPercent}%</Badge>
            )}
            <p className="text-xs text-foreground-500">
                of {formatAmount(unit.purchaseCost)}
                {unit.purchasedAt ? ` · ${formatDate(unit.purchasedAt)}` : ""}
            </p>
        </div>
    );
}

function UnitRow({ unit, onSetCost }: Readonly<{ unit: api.FinanceUnitDto; onSetCost: () => void }>) {
    return (
        <li className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-divider pb-4 last:border-none last:pb-0 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_7rem] md:items-center">
            <div className="col-span-2 min-w-0 md:col-span-1">
                <p className="break-words text-sm font-semibold text-foreground">{unit.itemName}</p>
                <p className="mt-0.5 text-xs text-foreground-500">
                    <span className="font-mono">{unit.serialNumber}</span> · {humanizeEnum(unit.category)}
                </p>
            </div>
            <div>
                <SectionLabel className="mb-1">In period</SectionLabel>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatAmount(unit.revenueInPeriod)}
                </p>
                <p className="text-xs text-foreground-500">
                    {unit.rentedDaysInPeriod} {unit.rentedDaysInPeriod === 1 ? "day" : "days"} rented
                </p>
            </div>
            <div>
                <SectionLabel className="mb-1">Lifetime</SectionLabel>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                    {formatAmount(unit.lifetimeRevenue)}
                </p>
            </div>
            <div>
                <SectionLabel className="mb-1">ROI</SectionLabel>
                <Roi unit={unit} />
            </div>
            <div className="col-span-2 md:col-span-1">
                <Button size="sm" variant="secondary" onPress={onSetCost} className="md:w-full">
                    {unit.purchaseCost === undefined ? "Set cost" : "Edit cost"}
                </Button>
            </div>
        </li>
    );
}

/**
 * Every unit in the fleet with what it earned in the period and over its life,
 * against what it cost. Repairs recorded as expenses are not taken off the ROI.
 */
function FinanceUnits({ period }: Readonly<{ period: ReportPeriod }>) {
    const units = useFinanceUnits(period);
    const { performActionAsync, isPending } = useOwnerFinanceActions();
    const [editing, setEditing] = useState<api.FinanceUnitDto | null>(null);

    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Units</h2>
            <p className="mt-1 text-xs text-foreground-500">
                Revenue is rental, extension and installation as billed. ROI is lifetime revenue against the purchase
                cost; repair expenses are not taken off.
            </p>

            <div className="mt-6">
                <ReportState
                    isPending={units.isPending}
                    error={units.error}
                    onRetry={() => void units.refetch()}
                    what="the units"
                >
                    {units.data &&
                        (units.data.units.length === 0 ? (
                            <p className="py-6 text-sm text-foreground-500">There are no units in the fleet yet.</p>
                        ) : (
                            <ul className="space-y-4">
                                {units.data.units.map((unit) => (
                                    <UnitRow key={unit.serialNumber} unit={unit} onSetCost={() => setEditing(unit)} />
                                ))}
                            </ul>
                        ))}
                </ReportState>
            </div>

            {editing && (
                <UnitCostModal
                    unit={editing}
                    onClose={() => setEditing(null)}
                    performActionAsync={performActionAsync}
                    isPending={isPending}
                />
            )}
        </Card>
    );
}

export default FinanceUnits;
