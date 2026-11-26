import { useQuery } from "@tanstack/react-query";
import type * as api from "@/api/shared/schema";
import {
    type ReportPeriod,
    getExpenses,
    getFinanceBreakdown,
    getFinanceEvents,
    getFinanceProfit,
    getFinanceSummary,
    getFinanceUnits,
} from "@/service/OwnerService";
import type { ServiceResult } from "@/service/AdminService";

/** Every owner report is keyed under this prefix, so a mutation can refresh the ones it touches. */
export const OWNER_FINANCE_KEY = "ownerFinance";

/**
 * Unwraps a service result the way the other finance queries do. A refused request
 * (400, e.g. a period too long) carries the fix in the server's words; any other
 * failure throws without a message, so the section shows its own wording.
 */
async function unwrap<T>(result: Promise<ServiceResult<T | null>>): Promise<T> {
    const response = await result;
    if (response.httpStatus !== 200 || !response.data) {
        throw new Error(response.httpStatus === 400 ? response.message : "");
    }
    return response.data;
}

export function useFinanceSummary(period: ReportPeriod, granularity: api.FinanceGranularityEnum) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "summary", period.from, period.to, granularity],
        queryFn: () => unwrap(getFinanceSummary(period, granularity)),
    });
}

export function useFinanceBreakdown(period: ReportPeriod, dimension: api.FinanceDimensionEnum) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "breakdown", period.from, period.to, dimension],
        queryFn: () => unwrap(getFinanceBreakdown(period, dimension)),
    });
}

export function useFinanceProfit(period: ReportPeriod) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "profit", period.from, period.to],
        queryFn: () => unwrap(getFinanceProfit(period)),
    });
}

export function useExpenses(period: ReportPeriod) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "expenses", period.from, period.to],
        queryFn: () => unwrap(getExpenses(period)),
    });
}

export function useFinanceUnits(period: ReportPeriod) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "units", period.from, period.to],
        queryFn: () => unwrap(getFinanceUnits(period)),
    });
}

export function useFinanceEvents(period: ReportPeriod) {
    return useQuery({
        queryKey: [OWNER_FINANCE_KEY, "events", period.from, period.to],
        queryFn: () => unwrap(getFinanceEvents(period)),
    });
}
