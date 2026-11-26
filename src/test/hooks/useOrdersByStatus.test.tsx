import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getAdminAllOrders } from "@/service/EmployeeService";
import { useOrdersByStatus } from "@/hooks/useOrdersByStatus";
import { orderResponse } from "@/test/config/fixtures";

vi.mock("@/service/EmployeeService", () => ({
    getAdminAllOrders: vi.fn(),
}));

function page(count: number, from = 0) {
    return Array.from({ length: count }, (_, i) =>
        orderResponse({ orderNumber: `ORD-${from + i}`, orderId: `id-${from + i}` }),
    );
}

function mount() {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return renderHook(() => useOrdersByStatus({ status: "ACTIVE", size: 10 }), { wrapper });
}

afterEach(() => {
    vi.clearAllMocks();
});

describe("useOrdersByStatus", () => {
    it("stops at a short page without asking again", async () => {
        vi.mocked(getAdminAllOrders).mockResolvedValueOnce(page(7));

        const { result } = mount();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.orders).toHaveLength(7);
        expect(result.current.hasNextPage).toBe(false);
        expect(getAdminAllOrders).toHaveBeenCalledTimes(1);
    });

    // Without a total from the server a full page cannot tell whether it was the last one,
    // so a lane holding exactly one page reports "more" until the empty page settles it.
    it("settles a full last page after one empty follow-up", async () => {
        vi.mocked(getAdminAllOrders).mockResolvedValueOnce(page(10)).mockResolvedValueOnce([]);

        const { result } = mount();
        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.hasNextPage).toBe(true);

        await act(() => result.current.fetchNextPage());

        await waitFor(() => expect(result.current.hasNextPage).toBe(false));
        expect(result.current.orders).toHaveLength(10);
        expect(getAdminAllOrders).toHaveBeenLastCalledWith(
            expect.objectContaining({ lastId: "id-9", lastStartDate: page(1)[0].startDate }),
        );
    });
});
