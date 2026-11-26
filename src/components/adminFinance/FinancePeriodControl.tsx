import AppDatePicker from "@/components/ui/AppDatePicker";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { ReportPeriod } from "@/service/OwnerService";
import { PERIOD_PRESETS, matchingPreset, periodError, presetPeriod } from "./financePeriod";

/**
 * The one period every report on the page reads. Presets cover the usual
 * questions; the dates cover the rest, and the server's limits are checked here
 * first, so a period it would refuse is never sent.
 */
function FinancePeriodControl({
    period,
    onChange,
}: Readonly<{
    period: ReportPeriod;
    onChange: (period: ReportPeriod) => void;
}>) {
    const selectedPreset = matchingPreset(period);
    const error = periodError(period);

    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <fieldset
                aria-label="Period"
                className="flex min-w-0 flex-wrap gap-1 self-start rounded-medium bg-content2 p-1"
            >
                {PERIOD_PRESETS.map(({ value, label }) => {
                    const isSelected = selectedPreset === value;

                    return (
                        <Button
                            key={value}
                            size="sm"
                            variant={isSelected ? "secondary" : "ghost"}
                            aria-pressed={isSelected}
                            onPress={() => onChange(presetPeriod(value))}
                            className={cx(!isSelected && "border-1 border-transparent")}
                        >
                            {label}
                        </Button>
                    );
                })}
            </fieldset>

            <div className="grid grid-cols-2 gap-3 lg:w-96">
                <AppDatePicker
                    label="From"
                    value={period.from}
                    onChange={(from) => onChange({ ...period, from })}
                    disallowFuture
                />
                <AppDatePicker
                    label="To"
                    value={period.to}
                    onChange={(to) => onChange({ ...period, to })}
                    minValue={period.from || undefined}
                    disallowFuture
                    errorMessage={error}
                />
            </div>
        </div>
    );
}

export default FinancePeriodControl;
