import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadTextFile } from "@/util/FileDownload";

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("downloadTextFile", () => {
    it("saves the text under the given name and releases the object URL", async () => {
        const createObjectURL = vi.fn(() => "blob:finance");
        const revokeObjectURL = vi.fn();
        vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

        downloadTextFile("ledger,kind\r\n", "finance-events_2026-09-01_2026-09-23.csv", "text/csv");

        const clicked = click.mock.contexts[0] as HTMLAnchorElement;

        const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
        expect(blob.type).toBe("text/csv");
        expect(await blob.text()).toBe("ledger,kind\r\n");
        expect(clicked?.download).toBe("finance-events_2026-09-01_2026-09-23.csv");
        expect(clicked?.getAttribute("href")).toBe("blob:finance");
        expect(clicked?.isConnected).toBe(false);
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:finance");
    });
});
