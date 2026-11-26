import { useState } from "react";
import type * as api from "@/api/shared/schema";
import Alert from "@/components/ui/Alert";
import AppModal from "@/components/ui/AppModal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import MoneyRow from "@/components/ui/MoneyRow";
import SectionLabel from "@/components/ui/SectionLabel";
import { useExpenses, useFinanceUnits } from "@/hooks/useOwnerFinance";
import { useOwnerFinanceActions } from "@/hooks/useOwnerFinanceActions";
import type { ReportPeriod } from "@/service/OwnerService";
import { formatDate } from "@/util/DateTimeUtils";
import ExpenseModal from "./ExpenseModal";
import { BUSINESS_CURRENCY, formatAmount, humanizeEnum } from "./financeFormat";
import ReportState from "./ReportState";

/** Totals per category, largest first, added up from the listed expenses themselves. */
function byCategory(expenses: api.ExpenseResponseDto[]) {
    const totals = new Map<api.ExpenseCategoryEnum, bigint>();
    for (const expense of expenses) {
        totals.set(expense.category, (totals.get(expense.category) ?? 0n) + BigInt(expense.amount));
    }
    return [...totals.entries()].sort(([, a], [, b]) => {
        if (a === b) return 0;
        return a > b ? -1 : 1;
    });
}

function ExpenseRow({ expense, onDelete }: Readonly<{ expense: api.ExpenseResponseDto; onDelete: () => void }>) {
    return (
        <li className="flex items-start justify-between gap-3 border-b border-divider pb-3 last:border-none last:pb-0">
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    <Badge>{humanizeEnum(expense.category)}</Badge>
                    <span className="min-w-0 break-words text-sm text-foreground">{expense.description}</span>
                </div>
                <p className="mt-1 break-words text-xs text-foreground-500">
                    {formatDate(expense.occurredOn)}
                    {expense.serialNumber ? ` · ${expense.serialNumber}` : ""}
                    {expense.actorEmail ? ` · ${expense.actorEmail}` : ""}
                </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="whitespace-nowrap text-sm font-semibold tabular-nums">
                    {formatAmount(expense.amount)}
                </span>
                <Button size="sm" variant="danger-ghost" onPress={onDelete}>
                    Delete
                </Button>
            </div>
        </li>
    );
}

/**
 * The period's expenses: what they add up to, by category, and each entry. An
 * entry cannot be edited — a wrong one is deleted and entered again.
 */
function FinanceExpenses({ period }: Readonly<{ period: ReportPeriod }>) {
    const expenses = useExpenses(period);
    // The unit list is the fleet, whatever the period; the form only needs it to name a unit.
    const units = useFinanceUnits(period);
    const { performActionAsync, isPending } = useOwnerFinanceActions();

    const [isAdding, setIsAdding] = useState(false);
    const [deleting, setDeleting] = useState<api.ExpenseResponseDto | null>(null);

    async function confirmDelete() {
        if (!deleting) return;
        try {
            await performActionAsync({ action: "deleteExpense", expenseId: deleting.id });
            setDeleting(null);
        } catch {
            // The snackbar already carries the backend's refusal.
        }
    }

    return (
        <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">Expenses</h2>
                <Button size="sm" onPress={() => setIsAdding(true)}>
                    Add expense
                </Button>
            </div>

            <div className="mt-4">
                <ReportState
                    isPending={expenses.isPending}
                    error={expenses.error}
                    onRetry={() => void expenses.refetch()}
                    what="the expenses"
                >
                    {expenses.data &&
                        (expenses.data.expenses.length === 0 ? (
                            <p className="py-6 text-sm text-foreground-500">No expenses recorded in this period.</p>
                        ) : (
                            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
                                <ul className="space-y-3">
                                    {expenses.data.expenses.map((expense) => (
                                        <ExpenseRow
                                            key={expense.id}
                                            expense={expense}
                                            onDelete={() => setDeleting(expense)}
                                        />
                                    ))}
                                </ul>
                                <section className="lg:border-l lg:border-divider lg:pl-8">
                                    <SectionLabel as="h3" className="mb-3">
                                        By category
                                    </SectionLabel>
                                    <dl className="space-y-2">
                                        {byCategory(expenses.data.expenses).map(([category, total]) => (
                                            <MoneyRow
                                                key={category}
                                                label={humanizeEnum(category)}
                                                amount={total.toString()}
                                                currency={BUSINESS_CURRENCY}
                                            />
                                        ))}
                                        <div className="border-t border-divider pt-2">
                                            <MoneyRow
                                                label="Total"
                                                amount={expenses.data.total}
                                                currency={BUSINESS_CURRENCY}
                                                emphasized
                                            />
                                        </div>
                                    </dl>
                                </section>
                            </div>
                        ))}
                </ReportState>
            </div>

            {isAdding && (
                <ExpenseModal
                    units={units.data?.units ?? []}
                    onClose={() => setIsAdding(false)}
                    performActionAsync={performActionAsync}
                    isPending={isPending}
                />
            )}

            <AppModal
                isOpen={deleting !== null}
                onClose={() => setDeleting(null)}
                size="sm"
                title="Delete expense"
                footer={
                    <>
                        <Button variant="ghost" onPress={() => setDeleting(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onPress={confirmDelete} isLoading={isPending}>
                            Delete
                        </Button>
                    </>
                }
            >
                {deleting && (
                    <>
                        <p className="text-foreground">
                            Delete <span className="font-semibold">{deleting.description}</span>,{" "}
                            {formatAmount(deleting.amount)} on {formatDate(deleting.occurredOn)}?
                        </p>
                        <Alert tone="danger" className="mt-3">
                            The entry is removed for good and the profit report changes with it.
                        </Alert>
                    </>
                )}
            </AppModal>
        </Card>
    );
}

export default FinanceExpenses;
