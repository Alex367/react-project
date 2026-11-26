import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/shared/schema";
import { type ApiStub, stub } from "@/test/config/apiStub";
import {
    getOrderFinance,
    getUnpaidOrders,
    receiveOrderDeposit,
    recordOrderPayment,
    returnOrderDeposit,
    withholdOrderDeposit,
} from "@/service/AdminService";
import {
    correctOrderMoney,
    createExpense,
    deleteExpense,
    exportFinanceEvents,
    getExpenses,
    getFinanceBreakdown,
    getFinanceEvents,
    getFinanceProfit,
    getFinanceSummary,
    getFinanceUnits,
    reverseOrderPayment,
    setUnitPurchaseCost,
} from "@/service/OwnerService";

vi.mock("@/api/shared/schema", () => ({
    getOrderFinance: vi.fn(),
    getUnpaidOrders: vi.fn(),
    recordOrderPayment: vi.fn(),
    receiveOrderDeposit: vi.fn(),
    returnOrderDeposit: vi.fn(),
    withholdOrderDeposit: vi.fn(),
    correctOrderMoney: vi.fn(),
    reverseOrderPayment: vi.fn(),
    getFinanceSummary: vi.fn(),
    getFinanceBreakdown: vi.fn(),
    getFinanceProfit: vi.fn(),
    getExpenses: vi.fn(),
    getFinanceUnits: vi.fn(),
    getFinanceEvents: vi.fn(),
    createExpense: vi.fn(),
    deleteExpense: vi.fn(),
    setUnitPurchaseCost: vi.fn(),
    exportFinanceEvents: vi.fn(),
}));

const ORDER_NUMBER = "ORD-260923-52BAE";

function respond(fn: unknown, response: ApiStub) {
    stub(fn).mockResolvedValue(response);
}

beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("getOrderFinance", () => {
    it("returns the finance card on 200", async () => {
        respond(api.getOrderFinance, { status: 200, data: { orderNumber: ORDER_NUMBER, due: "1800000" } });

        const result = await getOrderFinance({ orderNumber: ORDER_NUMBER });

        expect(result.httpStatus).toBe(200);
        expect(result.data).toMatchObject({ due: "1800000" });
        expect(api.getOrderFinance).toHaveBeenCalledWith(
            expect.objectContaining({ path: { orderNumber: ORDER_NUMBER } }),
        );
    });

    it("returns the server message when the order is missing", async () => {
        respond(api.getOrderFinance, { status: 404, error: { message: "Order not found" } });

        await expect(getOrderFinance({ orderNumber: ORDER_NUMBER })).resolves.toMatchObject({
            httpStatus: 404,
            message: "Order not found",
        });
    });
});

describe("getUnpaidOrders", () => {
    it("returns the list on 200", async () => {
        respond(api.getUnpaidOrders, { status: 200, data: { orders: [{ orderNumber: ORDER_NUMBER }] } });

        await expect(getUnpaidOrders()).resolves.toMatchObject({
            httpStatus: 200,
            data: { orders: [{ orderNumber: ORDER_NUMBER }] },
        });
    });
});

describe.each([
    { name: "recordOrderPayment", apiFn: () => api.recordOrderPayment, run: recordOrderPayment },
    { name: "receiveOrderDeposit", apiFn: () => api.receiveOrderDeposit, run: receiveOrderDeposit },
    { name: "returnOrderDeposit", apiFn: () => api.returnOrderDeposit, run: returnOrderDeposit },
])("$name", ({ apiFn, run }) => {
    const body = { orderNumber: ORDER_NUMBER, amount: "1000000", method: "CASH" as const };

    it("reports 201 when the movement is recorded", async () => {
        respond(apiFn(), { status: 201 });

        await expect(run(body)).resolves.toMatchObject({ httpStatus: 201 });
        expect(apiFn()).toHaveBeenCalledWith(expect.objectContaining({ body }));
    });

    it("hands the backend's refusal back in its own words", async () => {
        respond(apiFn(), { status: 400, error: { message: "Amount exceeds the amount still due (1)." } });

        await expect(run(body)).resolves.toMatchObject({
            httpStatus: 400,
            message: "Amount exceeds the amount still due (1).",
        });
    });
});

describe("withholdOrderDeposit", () => {
    it("sends the mandatory note with the amount", async () => {
        respond(api.withholdOrderDeposit, { status: 201 });

        await withholdOrderDeposit({ orderNumber: ORDER_NUMBER, amount: "500000", note: "Cracked stand" });

        expect(api.withholdOrderDeposit).toHaveBeenCalledWith(
            expect.objectContaining({
                body: { orderNumber: ORDER_NUMBER, amount: "500000", note: "Cracked stand" },
            }),
        );
    });
});

describe("correctOrderMoney", () => {
    const body = { orderNumber: ORDER_NUMBER, kind: "PAYMENT_RECEIVED" as const, amount: "-400000", note: "Miscount" };

    it("reports 201 when the correction is recorded", async () => {
        respond(api.correctOrderMoney, { status: 201 });

        await expect(correctOrderMoney(body)).resolves.toMatchObject({ httpStatus: 201 });
    });

    it("throws with the backend's refusal", async () => {
        respond(api.correctOrderMoney, {
            status: 400,
            error: { message: "Correction would drive PAYMENT_RECEIVED below zero (-1)." },
        });

        await expect(correctOrderMoney(body)).rejects.toThrow(
            "Correction would drive PAYMENT_RECEIVED below zero (-1).",
        );
    });
});

describe("reverseOrderPayment", () => {
    const body = { paymentId: "5f4d9b6e-0000-0000-0000-000000000001", note: "Courier mixed the orders up" };

    it("reports 201 when the row is reversed", async () => {
        respond(api.reverseOrderPayment, { status: 201 });

        await expect(reverseOrderPayment(body)).resolves.toMatchObject({ httpStatus: 201 });
        expect(api.reverseOrderPayment).toHaveBeenCalledWith(expect.objectContaining({ body }));
    });

    it("throws with the backend's refusal on a second reversal", async () => {
        respond(api.reverseOrderPayment, { status: 400, error: { message: "Payment is already reversed." } });

        await expect(reverseOrderPayment(body)).rejects.toThrow("Payment is already reversed.");
    });
});

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

describe.each([
    { name: "getFinanceProfit", apiFn: () => api.getFinanceProfit, run: () => getFinanceProfit(PERIOD) },
    { name: "getExpenses", apiFn: () => api.getExpenses, run: () => getExpenses(PERIOD) },
    { name: "getFinanceUnits", apiFn: () => api.getFinanceUnits, run: () => getFinanceUnits(PERIOD) },
    { name: "getFinanceEvents", apiFn: () => api.getFinanceEvents, run: () => getFinanceEvents(PERIOD) },
])("$name", ({ apiFn, run }) => {
    it("asks for the period and returns the report on 200", async () => {
        respond(apiFn(), { status: 200, data: { from: PERIOD.from, to: PERIOD.to } });

        await expect(run()).resolves.toMatchObject({ httpStatus: 200, data: { from: PERIOD.from } });
        expect(apiFn()).toHaveBeenCalledWith(expect.objectContaining({ query: PERIOD }));
    });

    it("hands the backend's refusal back in its own words", async () => {
        respond(apiFn(), { status: 400, error: { message: "The period is longer than 731 days." } });

        await expect(run()).resolves.toMatchObject({
            httpStatus: 400,
            message: "The period is longer than 731 days.",
        });
    });
});

describe("getFinanceSummary", () => {
    it("sends the bucket size with the period", async () => {
        respond(api.getFinanceSummary, { status: 200, data: { accrued: "2800000" } });

        await expect(getFinanceSummary(PERIOD, "WEEK")).resolves.toMatchObject({ data: { accrued: "2800000" } });
        expect(api.getFinanceSummary).toHaveBeenCalledWith(
            expect.objectContaining({ query: { ...PERIOD, granularity: "WEEK" } }),
        );
    });
});

describe("getFinanceBreakdown", () => {
    it("sends the dimension with the period", async () => {
        respond(api.getFinanceBreakdown, { status: 200, data: { rows: [] } });

        await getFinanceBreakdown(PERIOD, "PAYMENT_METHOD");

        expect(api.getFinanceBreakdown).toHaveBeenCalledWith(
            expect.objectContaining({ query: { ...PERIOD, dimension: "PAYMENT_METHOD" } }),
        );
    });
});

describe("createExpense", () => {
    const body = {
        category: "WAREHOUSE_RENT" as const,
        amount: "500000",
        currency: "IDR" as const,
        description: "September warehouse rent",
    };

    it("reports 201 when the expense is recorded", async () => {
        respond(api.createExpense, { status: 201 });

        await expect(createExpense(body)).resolves.toMatchObject({ httpStatus: 201 });
        expect(api.createExpense).toHaveBeenCalledWith(expect.objectContaining({ body }));
    });

    it("hands the backend's refusal back in its own words", async () => {
        respond(api.createExpense, { status: 400, error: { message: "Amount must be positive" } });

        await expect(createExpense(body)).resolves.toMatchObject({
            httpStatus: 400,
            message: "Amount must be positive",
        });
    });
});

describe("deleteExpense", () => {
    it("addresses the expense by id", async () => {
        respond(api.deleteExpense, { status: 200 });

        await expect(deleteExpense("e-1")).resolves.toMatchObject({ httpStatus: 200 });
        expect(api.deleteExpense).toHaveBeenCalledWith(expect.objectContaining({ path: { expenseId: "e-1" } }));
    });
});

describe("setUnitPurchaseCost", () => {
    it("sends the cost and the purchase date together", async () => {
        const body = { serialNumber: "PS5-12345", purchaseCost: "5000000", purchasedAt: "2026-01-15" };
        respond(api.setUnitPurchaseCost, { status: 200 });

        await expect(setUnitPurchaseCost(body)).resolves.toMatchObject({ httpStatus: 200 });
        expect(api.setUnitPurchaseCost).toHaveBeenCalledWith(expect.objectContaining({ body }));
    });
});

describe("exportFinanceEvents", () => {
    it("returns the CSV text on 200", async () => {
        stub(api.exportFinanceEvents).mockResolvedValue({ status: 200, data: "ledger,kind\r\n" });

        await expect(exportFinanceEvents(PERIOD)).resolves.toMatchObject({ httpStatus: 200, data: "ledger,kind\r\n" });
        expect(api.exportFinanceEvents).toHaveBeenCalledWith(expect.objectContaining({ query: PERIOD }));
    });

    // The export is fetched as text, so a refusal arrives as unparsed JSON.
    it("reads the backend's message out of the raw error text", async () => {
        stub(api.exportFinanceEvents).mockResolvedValue({
            status: 400,
            error: JSON.stringify({ name: "BadRequest", message: "The period is longer than 731 days." }),
        });

        await expect(exportFinanceEvents(PERIOD)).resolves.toMatchObject({
            httpStatus: 400,
            message: "The period is longer than 731 days.",
            data: null,
        });
    });

    it("falls back to its own wording when the error is not JSON", async () => {
        stub(api.exportFinanceEvents).mockResolvedValue({ status: 502, error: "<html>Bad gateway</html>" });

        await expect(exportFinanceEvents(PERIOD)).resolves.toMatchObject({
            httpStatus: 502,
            message: "Failed to export the finance events.",
        });
    });

    it("reports a request that never completed as a server error", async () => {
        stub(api.exportFinanceEvents).mockRejectedValue(new Error("Network Error"));

        await expect(exportFinanceEvents(PERIOD)).resolves.toMatchObject({ httpStatus: 500, data: null });
    });
});
