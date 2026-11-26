import { useMutation, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import type * as api from "@/api/shared/schema";
import type { ServiceResult } from "@/service/AdminService";
import { createExpense, deleteExpense, setUnitPurchaseCost } from "@/service/OwnerService";
import { OWNER_FINANCE_KEY } from "./useOwnerFinance";

/** The owner's writes on the finance page; the body follows the endpoint of each action. */
export type OwnerFinanceActionInput =
    | { action: "createExpense"; body: api.ExpenseCreateRequestDto }
    | { action: "deleteExpense"; expenseId: string }
    | { action: "setUnitCost"; body: api.UnitCostRequestDto };

const SUCCESS_MESSAGES: Record<OwnerFinanceActionInput["action"], string> = {
    createExpense: "Expense recorded",
    deleteExpense: "Expense deleted",
    setUnitCost: "Purchase cost saved",
};

/**
 * The reports each write changes: expenses feed the profit report, a unit's cost
 * feeds its ROI and, once dated, the units bought in the profit report.
 */
const AFFECTED_REPORTS: Record<OwnerFinanceActionInput["action"], string[]> = {
    createExpense: ["expenses", "profit"],
    deleteExpense: ["expenses", "profit"],
    setUnitCost: ["units", "profit"],
};

function ensureDone(result: ServiceResult<null>, okStatus: number) {
    if (result.httpStatus !== okStatus) {
        throw new Error(result.message);
    }
    return result;
}

async function performAction(input: OwnerFinanceActionInput) {
    switch (input.action) {
        case "createExpense":
            return ensureDone(await createExpense(input.body), 201);
        case "deleteExpense":
            return ensureDone(await deleteExpense(input.expenseId), 200);
        case "setUnitCost":
            return ensureDone(await setUnitPurchaseCost(input.body), 200);
    }
}

export function useOwnerFinanceActions() {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: performAction,
        onSuccess: async (_, input) => {
            await Promise.all(
                AFFECTED_REPORTS[input.action].map((report) =>
                    queryClient.invalidateQueries({ queryKey: [OWNER_FINANCE_KEY, report] }),
                ),
            );
            enqueueSnackbar(SUCCESS_MESSAGES[input.action], { variant: "success", autoHideDuration: 1500 });
        },
        onError: (error) => {
            // The backend explains its refusals (future date, unknown serial) — show its wording.
            enqueueSnackbar(error?.message || "Finance operation failed", { variant: "error", autoHideDuration: 3000 });
        },
    });

    return {
        performActionAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
