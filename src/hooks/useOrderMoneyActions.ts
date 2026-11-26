import { useMutation, useQueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import * as api from "@/api/shared/schema";
import {
    ServiceResult,
    receiveOrderDeposit,
    recordOrderPayment,
    returnOrderDeposit,
    withholdOrderDeposit,
} from "@/service/AdminService";
import { correctOrderMoney, reverseOrderPayment } from "@/service/OwnerService";

/** Every way money moves on an order; the body shape follows the endpoint of each action. */
export type MoneyActionInput =
    | { action: "recordPayment"; body: api.FinancePaymentRequestDto }
    | { action: "receiveDeposit"; body: api.FinanceDepositRequestDto }
    | { action: "returnDeposit"; body: api.FinanceDepositRequestDto }
    | { action: "withholdDeposit"; body: api.FinanceDepositWithholdRequestDto }
    | { action: "correct"; body: api.FinanceCorrectionRequestDto }
    | { action: "reverse"; body: api.FinanceReversalRequestDto };

const SUCCESS_MESSAGES: Record<MoneyActionInput["action"], string> = {
    recordPayment: "Payment recorded",
    receiveDeposit: "Deposit receipt recorded",
    returnDeposit: "Deposit return recorded",
    withholdDeposit: "Deposit withholding recorded",
    correct: "Correction recorded",
    reverse: "Money row reversed",
};

/**
 * The two services report a refusal differently — AdminService hands it back as a result,
 * OwnerService throws it — so every action funnels through this guard and both styles end
 * the same way: a thrown Error carrying the backend's words for the snackbar.
 */
function ensureRecorded(result: ServiceResult<null>) {
    if (result.httpStatus !== 201) {
        throw new Error(result.message);
    }
    return result;
}

async function performMoneyAction(input: MoneyActionInput) {
    switch (input.action) {
        case "recordPayment":
            return ensureRecorded(await recordOrderPayment(input.body));
        case "receiveDeposit":
            return ensureRecorded(await receiveOrderDeposit(input.body));
        case "returnDeposit":
            return ensureRecorded(await returnOrderDeposit(input.body));
        case "withholdDeposit":
            return ensureRecorded(await withholdOrderDeposit(input.body));
        case "correct":
            return ensureRecorded(await correctOrderMoney(input.body));
        case "reverse":
            return ensureRecorded(await reverseOrderPayment(input.body));
    }
}

export function useOrderMoneyActions({ orderNumber }: { orderNumber: api.OrderNumber }) {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: performMoneyAction,
        onSuccess: async (_, input) => {
            await queryClient.invalidateQueries({ queryKey: ["orderFinance", orderNumber] });
            await queryClient.invalidateQueries({ queryKey: ["unpaidOrders"] });
            enqueueSnackbar(SUCCESS_MESSAGES[input.action], { variant: "success", autoHideDuration: 1500 });
        },
        onError: (error) => {
            // The backend explains its refusals (status window, amount cap, already reversed) — show its wording.
            enqueueSnackbar(error?.message || "Money operation failed", { variant: "error", autoHideDuration: 3000 });
        },
    });

    return {
        performMoneyAction: mutation.mutate,
        performMoneyActionAsync: mutation.mutateAsync,
        isPending: mutation.isPending,
    };
}
