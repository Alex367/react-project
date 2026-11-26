import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getFinanceProfit } from "@/service/OwnerService";
import { useFinanceProfit } from "@/hooks/useOwnerFinance";

vi.mock("@/service/OwnerService", () => ({
    getFinanceProfit: vi.fn(),
}));

const PERIOD = { from: "2026-09-01", to: "2026-09-23" };

function mount() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return renderHook(() => useFinanceProfit(PERIOD), { wrapper });
}

afterEach(() => {
    vi.clearAllMocks();
});

describe("owner finance queries", () => {
    it("pass on the reason the server refused a report for", async () => {
        vi.mocked(getFinanceProfit).mockResolvedValue({
            httpStatus: 400,
            message: "The period is longer than 731 days. Request a shorter one.",
            data: null,
        });

        const { result } = mount();

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe("The period is longer than 731 days. Request a shorter one.");
    });

    it("leave any other failure for the section to word", async () => {
        vi.mocked(getFinanceProfit).mockResolvedValue({ httpStatus: 500, message: "Failed", data: null });

        const { result } = mount();

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.error?.message).toBe("");
    });
});
