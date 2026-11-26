import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type * as api from "@/api/shared/schema";
import { getSupportInfo } from "@/service/PublicService";
import { useSupportInfo } from "@/hooks/useSupportInfo";

vi.mock("@/service/PublicService", () => ({
    getSupportInfo: vi.fn(),
}));

const contacts: api.SupportContactsResponseDto = {
    whatsapp: { phone: "+6281234567890", url: "https://wa.me/6281234567890" },
};

function mount() {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    return renderHook(() => useSupportInfo(), { wrapper });
}

afterEach(() => {
    vi.clearAllMocks();
});

describe("useSupportInfo", () => {
    it("exposes the contacts once they are read", async () => {
        vi.mocked(getSupportInfo).mockResolvedValue(contacts);

        const { result } = mount();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.supportData).toEqual(contacts);
    });

    // React Query treats an undefined result as a failed query, which would put the
    // admin settings form back into its error state instead of the empty one.
    it("reports unconfigured contacts as a successful empty result, not an error", async () => {
        vi.mocked(getSupportInfo).mockResolvedValue(undefined);

        const { result } = mount();

        await waitFor(() => expect(result.current.isSuccess).toBe(true));
        expect(result.current.supportData).toBeNull();
        expect(result.current.isError).toBe(false);
    });

    it("surfaces a read failure", async () => {
        vi.mocked(getSupportInfo).mockRejectedValue(new Error("Contacts unavailable"));

        const { result } = mount();

        await waitFor(() => expect(result.current.isError).toBe(true));
        expect(result.current.supportData).toBeUndefined();
    });
});
