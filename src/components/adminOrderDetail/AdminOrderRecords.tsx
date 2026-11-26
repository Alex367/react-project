import { useState, type ReactNode } from "react";
import { Spinner, Tab, Tabs } from "@heroui/react";
import type * as api from "@/api/shared/schema";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import HintTooltip from "@/components/ui/HintTooltip";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useOrderFinance } from "@/hooks/useOrderFinance";
import { useOrderMoneyActions } from "@/hooks/useOrderMoneyActions";
import AdminOrderHistory from "./AdminOrderHistory";
import { ChargesLedger, PaymentsLedger } from "./AdminOrderLedgers";
import MoneyCorrectionModal from "./MoneyCorrectionModal";
import MoneyReversalModal from "./MoneyReversalModal";

function TabTitle({ label, count }: Readonly<{ label: string; count?: number }>) {
    return (
        <span className="flex items-center gap-2">
            {label}{" "}
            {count !== undefined && (
                <span className="rounded-full bg-content2 px-2 py-0.5 text-xs font-medium tabular-nums text-foreground-600">
                    {count}
                </span>
            )}
        </span>
    );
}

/**
 * The order's paper trail — money movements, billed charges and status changes —
 * one list at a time, since they are read for an audit, not at every visit. The
 * owner's ledger fixes sit next to the ledger they fix. Their dialogs live outside
 * the tabs, which unmount every panel but the selected one.
 */
function AdminOrderRecords({
    orderNumber,
    history,
    isHistoryPending,
}: Readonly<{
    orderNumber: api.OrderNumber;
    history: api.OrderStatusHistoryResponseDto[] | null | undefined;
    isHistoryPending: boolean;
}>) {
    const { orderFinanceData: finance, isPending, isError, refetch } = useOrderFinance({ orderNumber });
    const { performMoneyActionAsync, isPending: isActing } = useOrderMoneyActions({ orderNumber });
    const { data: userInfoData } = useInfoUser();
    const isOwner = userInfoData?.role === "OWNER";

    const [isCorrectionOpen, setIsCorrectionOpen] = useState(false);
    const [reversalTarget, setReversalTarget] = useState<api.OrderPaymentResponseDto | null>(null);

    function financePanel(content: (finance: api.OrderFinanceResponseDto) => ReactNode) {
        if (isPending) {
            return (
                <div className="flex justify-center py-6">
                    <Spinner color="primary" aria-label="Loading finance" />
                </div>
            );
        }
        if (isError || !finance) {
            return (
                <div className="flex flex-col items-start gap-3">
                    <p className="text-sm text-foreground-500">We couldn&apos;t load the order&apos;s finance.</p>
                    <Button size="sm" variant="secondary" onPress={() => refetch()}>
                        Try again
                    </Button>
                </div>
            );
        }
        return content(finance);
    }

    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Records</h2>

            <Tabs
                aria-label="Order records"
                variant="underlined"
                classNames={{
                    base: "mt-2 w-full border-b border-divider",
                    tabList: "gap-4 p-0",
                    // The tab list scrolls, which clips anything drawn outside a tab, so the focus ring goes inside.
                    tab: "h-11 px-0 data-[focus-visible=true]:-outline-offset-2",
                    tabContent: "text-sm font-medium text-foreground-500 group-data-[selected=true]:text-foreground",
                    cursor: "w-full bg-foreground",
                    panel: "px-0 pb-0 pt-4",
                }}
            >
                <Tab key="movements" title={<TabTitle label="Movements" count={finance?.payments.length} />}>
                    {financePanel((loaded) => (
                        <>
                            {isOwner && (
                                <div className="mb-3 flex justify-end">
                                    <HintTooltip hint="Owner only: fix a mis-recorded amount with a signed correction on one money bucket.">
                                        <Button size="sm" variant="ghost" onPress={() => setIsCorrectionOpen(true)}>
                                            Correction
                                        </Button>
                                    </HintTooltip>
                                </div>
                            )}
                            <PaymentsLedger
                                payments={loaded.payments}
                                isOwner={isOwner}
                                onReverse={setReversalTarget}
                            />
                        </>
                    ))}
                </Tab>
                <Tab key="billed" title={<TabTitle label="Billed" count={finance?.charges.length} />}>
                    {financePanel((loaded) => (
                        <ChargesLedger charges={loaded.charges} />
                    ))}
                </Tab>
                <Tab key="history" title={<TabTitle label="History" count={history?.length} />}>
                    <AdminOrderHistory history={history} isPending={isHistoryPending} />
                </Tab>
            </Tabs>

            {isCorrectionOpen && finance && (
                <MoneyCorrectionModal
                    orderNumber={orderNumber}
                    currency={finance.currency}
                    onClose={() => setIsCorrectionOpen(false)}
                    performMoneyActionAsync={performMoneyActionAsync}
                    isPending={isActing}
                />
            )}
            {reversalTarget && (
                <MoneyReversalModal
                    payment={reversalTarget}
                    onClose={() => setReversalTarget(null)}
                    performMoneyActionAsync={performMoneyActionAsync}
                    isPending={isActing}
                />
            )}
        </Card>
    );
}

export default AdminOrderRecords;
