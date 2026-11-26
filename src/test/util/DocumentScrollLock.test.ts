import { afterEach, describe, expect, it, vi } from "vitest";
import { lockDocumentScroll } from "@/util/DocumentScrollLock";

afterEach(() => {
    document.body.removeAttribute("style");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("lockDocumentScroll", () => {
    it("pins the body without losing the reader's place", () => {
        vi.stubGlobal("scrollY", 420);
        vi.stubGlobal("scrollTo", vi.fn());

        lockDocumentScroll();

        // Offsetting by the scroll position keeps the same content under the sheet.
        expect(document.body.style.position).toBe("fixed");
        expect(document.body.style.top).toBe("-420px");
        expect(document.body.style.width).toBe("100%");
    });

    it("restores the previous styles and scroll position on release", () => {
        const scrollTo = vi.fn();
        vi.stubGlobal("scrollY", 420);
        vi.stubGlobal("scrollTo", scrollTo);
        document.body.style.position = "relative";

        lockDocumentScroll()();

        expect(document.body.style.position).toBe("relative");
        expect(document.body.style.top).toBe("");
        expect(scrollTo).toHaveBeenCalledWith(0, 420);
    });
});
