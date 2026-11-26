import { clientWithCredentials } from "@/api/shared/clientManager";
import * as api from "@/api/shared/schema";
import { ApiError } from "@/util/ApiError";
import { fail, toErrorMessage } from "@/util/CommonUtils";
import { callAdminApi, ServiceResult } from "./AdminService";

export async function undoTransitionOrder(requestDto: api.OrderUndoRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.undoOrderTransition({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error undo transition:", toErrorMessage(error));
    }

    if (response.status === 200) {
        console.info("Undo transition is successful.");
        return { httpStatus: 200, message: "Undo transition is successful.", data: null };
    }

    throw new ApiError(
        response.error?.message || "Unsuccessfull undo transition.",
        response.status,
        undefined,
        response.error?.name,
    );
}

// ============================= Order money =============================

export async function correctOrderMoney(requestDto: api.FinanceCorrectionRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.correctOrderMoney({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error money correction:", toErrorMessage(error));
    }

    if (response.status === 201) {
        console.info("Money correction recorded.");
        return { httpStatus: 201, message: "Money correction recorded.", data: null };
    }

    throw new ApiError(
        response.error?.message || "Failed to record the correction.",
        response.status,
        undefined,
        response.error?.name,
    );
}

export async function reverseOrderPayment(requestDto: api.FinanceReversalRequestDto): Promise<ServiceResult<null>> {
    let response;
    try {
        response = await api.reverseOrderPayment({ client: clientWithCredentials, body: requestDto });
    } catch (error) {
        fail("Error money reversal:", toErrorMessage(error));
    }

    if (response.status === 201) {
        console.info("Money row reversed.");
        return { httpStatus: 201, message: "Money row reversed.", data: null };
    }

    throw new ApiError(
        response.error?.message || "Failed to reverse the money row.",
        response.status,
        undefined,
        response.error?.name,
    );
}

// ============================= Finance reports =============================

/** A report period: both ends inclusive business dates, `YYYY-MM-DD`. */
export interface ReportPeriod {
    from: api.LocalDate;
    to: api.LocalDate;
}

export async function getFinanceSummary(period: ReportPeriod, granularity: api.FinanceGranularityEnum) {
    return callAdminApi(
        () => api.getFinanceSummary({ client: clientWithCredentials, query: { ...period, granularity } }),
        { successMessage: "Finance summary received.", failureMessage: "Failed to retrieve the finance summary." },
    ) as Promise<ServiceResult<api.FinanceSummaryResponseDto | null>>;
}

export async function getFinanceBreakdown(period: ReportPeriod, dimension: api.FinanceDimensionEnum) {
    return callAdminApi(
        () => api.getFinanceBreakdown({ client: clientWithCredentials, query: { ...period, dimension } }),
        { successMessage: "Finance breakdown received.", failureMessage: "Failed to retrieve the finance breakdown." },
    ) as Promise<ServiceResult<api.FinanceBreakdownResponseDto | null>>;
}

export async function getFinanceProfit(period: ReportPeriod) {
    return callAdminApi(() => api.getFinanceProfit({ client: clientWithCredentials, query: period }), {
        successMessage: "Profit report received.",
        failureMessage: "Failed to retrieve the profit report.",
    }) as Promise<ServiceResult<api.FinanceProfitResponseDto | null>>;
}

export async function getExpenses(period: ReportPeriod) {
    return callAdminApi(() => api.getExpenses({ client: clientWithCredentials, query: period }), {
        successMessage: "Expenses received.",
        failureMessage: "Failed to retrieve the expenses.",
    }) as Promise<ServiceResult<api.ExpensesResponseDto | null>>;
}

export async function getFinanceUnits(period: ReportPeriod) {
    return callAdminApi(() => api.getFinanceUnits({ client: clientWithCredentials, query: period }), {
        successMessage: "Unit economics received.",
        failureMessage: "Failed to retrieve the unit economics.",
    }) as Promise<ServiceResult<api.FinanceUnitsResponseDto | null>>;
}

export async function getFinanceEvents(period: ReportPeriod) {
    return callAdminApi(() => api.getFinanceEvents({ client: clientWithCredentials, query: period }), {
        successMessage: "Finance events received.",
        failureMessage: "Failed to retrieve the finance events.",
    }) as Promise<ServiceResult<api.FinanceEventsResponseDto | null>>;
}

export async function createExpense(requestDto: api.ExpenseCreateRequestDto) {
    return callAdminApi(() => api.createExpense({ client: clientWithCredentials, body: requestDto }), {
        okStatus: 201,
        successMessage: "Expense recorded.",
        failureMessage: "Failed to record the expense.",
    }) as Promise<ServiceResult<null>>;
}

export async function deleteExpense(expenseId: string) {
    return callAdminApi(() => api.deleteExpense({ client: clientWithCredentials, path: { expenseId } }), {
        successMessage: "Expense deleted.",
        failureMessage: "Failed to delete the expense.",
    }) as Promise<ServiceResult<null>>;
}

export async function setUnitPurchaseCost(requestDto: api.UnitCostRequestDto) {
    return callAdminApi(() => api.setUnitPurchaseCost({ client: clientWithCredentials, body: requestDto }), {
        successMessage: "Purchase cost saved.",
        failureMessage: "Failed to save the purchase cost.",
    }) as Promise<ServiceResult<null>>;
}

/**
 * The export is requested as text, so on a refusal the server's JSON error comes
 * back as a raw string too, and has to be parsed to reach its message.
 */
function exportFailureMessage(error: unknown, fallback: string): string {
    if (typeof error !== "string") return fallback;
    try {
        const parsed: unknown = JSON.parse(error);
        if (parsed && typeof parsed === "object" && "message" in parsed && typeof parsed.message === "string") {
            return parsed.message || fallback;
        }
    } catch {
        // Not JSON — nothing better to show than the fallback.
    }
    return fallback;
}

/** The period's ledger rows as CSV text, ready to be saved as a file. */
export async function exportFinanceEvents(period: ReportPeriod): Promise<ServiceResult<string | null>> {
    const failureMessage = "Failed to export the finance events.";
    try {
        const response = await api.exportFinanceEvents({ client: clientWithCredentials, query: period });
        if (response.status === 200) {
            return { httpStatus: 200, message: "Finance events exported.", data: String(response.data) };
        }
        return {
            httpStatus: response.status ?? 500,
            message: exportFailureMessage(response.error, failureMessage),
            data: null,
        };
    } catch (error) {
        console.error(`${failureMessage}:`, error);
        return { httpStatus: 500, message: failureMessage, data: null };
    }
}
