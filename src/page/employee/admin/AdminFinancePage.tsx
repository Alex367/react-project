import { useState, type ReactNode } from "react";
import { Tab, Tabs } from "@heroui/react";
import { LuDownload } from "react-icons/lu";
import BackLink from "@/components/backbutton/BackLink";
import Button from "@/components/ui/Button";
import FinanceBreakdown from "@/components/adminFinance/FinanceBreakdown";
import FinanceExpenses from "@/components/adminFinance/FinanceExpenses";
import FinanceJournal from "@/components/adminFinance/FinanceJournal";
import FinanceOverview from "@/components/adminFinance/FinanceOverview";
import FinancePeriodControl from "@/components/adminFinance/FinancePeriodControl";
import FinanceUnits from "@/components/adminFinance/FinanceUnits";
import { periodError, presetPeriod } from "@/components/adminFinance/financePeriod";
import { routes } from "@/config/routes";
import { useFinanceExport } from "@/hooks/useFinanceExport";
import type { ReportPeriod } from "@/service/OwnerService";

const TAB_CLASS_NAMES = {
    base: "w-full border-b border-divider",
    tabList: "gap-4 p-0",
    // The tab list scrolls, which clips anything drawn outside a tab, so the focus ring goes inside.
    tab: "h-11 px-0 data-[focus-visible=true]:-outline-offset-2",
    tabContent: "text-sm font-medium text-foreground-500 group-data-[selected=true]:text-foreground",
    cursor: "w-full bg-foreground",
    panel: "px-0 pb-0 pt-6",
};

/** The owner's finance desk: reports, expenses and unit economics for one period at a time. */
function AdminFinancePage() {
    const [period, setPeriod] = useState<ReportPeriod>(() => presetPeriod("THIS_MONTH"));
    // A period the server would refuse is never asked for.
    const periodProblem = periodError(period);
    const { exportEvents, isExporting } = useFinanceExport();

    // The period control already names the problem, but the eye is on the report — so the panel
    // repeats it there instead of sitting empty.
    function reportPanel(report: ReactNode) {
        if (!periodProblem) return report;
        return (
            <p className="py-6 text-sm text-foreground-500">{periodProblem} Fix the period above to see the reports.</p>
        );
    }

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <BackLink to={routes.employeeAdminDashboard()} label="Dashboard" />
                    <h1 className="text-2xl font-semibold tracking-tight">Finance</h1>
                </div>
                <Button
                    size="sm"
                    variant="secondary"
                    isDisabled={Boolean(periodProblem)}
                    isLoading={isExporting}
                    onPress={() => exportEvents(period)}
                    startContent={isExporting ? undefined : <LuDownload aria-hidden className="h-4 w-4" />}
                >
                    Export CSV
                </Button>
            </div>

            <div className="mb-6">
                <FinancePeriodControl period={period} onChange={setPeriod} />
            </div>

            <Tabs aria-label="Finance reports" variant="underlined" classNames={TAB_CLASS_NAMES}>
                <Tab key="overview" title="Overview">
                    {reportPanel(<FinanceOverview period={period} />)}
                </Tab>
                <Tab key="breakdown" title="Breakdown">
                    {reportPanel(<FinanceBreakdown period={period} />)}
                </Tab>
                <Tab key="expenses" title="Expenses">
                    {reportPanel(<FinanceExpenses period={period} />)}
                </Tab>
                <Tab key="units" title="Units">
                    {reportPanel(<FinanceUnits period={period} />)}
                </Tab>
                <Tab key="journal" title="Journal">
                    {reportPanel(<FinanceJournal period={period} />)}
                </Tab>
            </Tabs>
        </div>
    );
}

export default AdminFinancePage;
