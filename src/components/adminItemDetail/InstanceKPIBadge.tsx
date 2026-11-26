import type { InstanceKpi } from "./itemDetailTypes";
import Badge from "@/components/ui/Badge";
import type { StatusTone } from "@/components/ui/statusTokens";

/** Utilisation buckets: ≥70% healthy, ≥30% watch, below that under-used. */
function getKpiTone(percent: number): StatusTone {
    if (percent >= 70) return "success";
    if (percent >= 30) return "warning";
    return "danger";
}

function InstanceKPIBadge({ kpi }: Readonly<{ kpi?: InstanceKpi }>) {
    const hasKpi = typeof kpi === "number" && !Number.isNaN(kpi);
    const percent = hasKpi ? Math.round(kpi * 100) : 0;

    return (
        <Badge tone={getKpiTone(percent)} dot className="tabular-nums" title="Utilisation">
            {hasKpi ? `${percent}%` : "—"}
        </Badge>
    );
}

export default InstanceKPIBadge;
