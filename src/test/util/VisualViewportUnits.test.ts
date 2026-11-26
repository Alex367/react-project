import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initVisualViewportUnits } from "@/util/VisualViewportUnits";

/** jsdom has no VisualViewport, so the tests install a minimal stand-in. */
class FakeVisualViewport extends EventTarget {
    height = 800;
    offsetTop = 0;
    scale = 1;
}

let viewport: FakeVisualViewport;
let dispose: (() => void) | undefined;

/** Starts the module and disposes of it after the test: its listeners sit on `document`,
 *  so a leaked one would answer the next test's focus events with a stale viewport. */
function init() {
    dispose = initVisualViewportUnits();
    return dispose;
}

function rootVar(name: string) {
    return document.documentElement.style.getPropertyValue(name);
}

beforeEach(() => {
    viewport = new FakeVisualViewport();
    vi.stubGlobal("visualViewport", viewport);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
        callback(0);
        return 1;
    });
    Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
});

afterEach(() => {
    dispose?.();
    dispose = undefined;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    for (const name of ["--vv-height", "--vv-offset-top", "--vv-obstruction-bottom", "--vv-safe-height"]) {
        document.documentElement.style.removeProperty(name);
    }
});

/** Replaces the synchronous rAF stub with a queue the test drains by hand. */
function useDeferredFrames() {
    const queue: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => queue.push(callback));
    return { queue, flush: () => queue.shift()?.(0) };
}

function focus(element: Element, type: "focusin" | "focusout" = "focusin") {
    document.body.append(element);
    element.dispatchEvent(new FocusEvent(type, { bubbles: true }));
}

describe("initVisualViewportUnits", () => {
    it("publishes the initial metrics on <html>", () => {
        init();

        expect(rootVar("--vv-height")).toBe("800px");
        expect(rootVar("--vv-offset-top")).toBe("0px");
        expect(rootVar("--vv-obstruction-bottom")).toBe("0px");
        expect(rootVar("--vv-safe-height")).toBe("800px");
    });

    it("tracks the keyboard: shrunk height, pan offset, bottom obstruction", () => {
        init();

        // iOS keyboard: the visual viewport shrinks and pans while innerHeight stays put.
        viewport.height = 500;
        viewport.offsetTop = 60;
        viewport.dispatchEvent(new Event("resize"));

        expect(rootVar("--vv-height")).toBe("500px");
        expect(rootVar("--vv-offset-top")).toBe("60px");
        expect(rootVar("--vv-obstruction-bottom")).toBe("240px");
        expect(rootVar("--vv-safe-height")).toBe("740px");
    });

    it("still reports the room a pinned surface has when iOS pans instead of shrinking", () => {
        init();

        // Scrollable page: iOS moves the whole keyboard into the pan, so nothing of
        // the layout viewport is covered from below and only the safe height shrinks.
        viewport.height = 500;
        viewport.offsetTop = 300;
        viewport.dispatchEvent(new Event("resize"));

        expect(rootVar("--vv-obstruction-bottom")).toBe("0px");
        expect(rootVar("--vv-safe-height")).toBe("500px");
    });

    it("recomputes the obstruction when only the window resizes (Safari toolbars)", () => {
        init();

        viewport.height = 500;
        Object.defineProperty(window, "innerHeight", { value: 900, configurable: true });
        window.dispatchEvent(new Event("resize"));

        expect(rootVar("--vv-obstruction-bottom")).toBe("400px");
    });

    it("reports a keyboard-free viewport while pinch-zoomed, so layout stays put", () => {
        init();

        viewport.height = 400;
        viewport.offsetTop = 100;
        viewport.scale = 2;
        viewport.dispatchEvent(new Event("scroll"));

        // Every token falls back to the layout viewport, --vv-height included.
        expect(rootVar("--vv-height")).toBe("800px");
        expect(rootVar("--vv-offset-top")).toBe("0px");
        expect(rootVar("--vv-obstruction-bottom")).toBe("0px");
        expect(rootVar("--vv-safe-height")).toBe("800px");
    });

    it("keeps sampling after a field is focused, because iOS reports the keyboard late", () => {
        const frames = useDeferredFrames();
        vi.spyOn(performance, "now").mockReturnValue(0);
        init();

        focus(document.createElement("input"));

        // iOS has not fired `resize` yet, but the height already holds its final value.
        viewport.height = 500;
        frames.flush();
        expect(rootVar("--vv-obstruction-bottom")).toBe("300px");

        // Still inside the window, so another sample is queued...
        expect(frames.queue).toHaveLength(1);
        vi.spyOn(performance, "now").mockReturnValue(1000);
        frames.flush();

        // ...and past it the loop stops on its own.
        expect(frames.queue).toHaveLength(0);
    });

    it("keeps sampling after a field is left, because iOS may never report the keyboard leaving", () => {
        const frames = useDeferredFrames();
        vi.spyOn(performance, "now").mockReturnValue(0);
        init();

        focus(document.createElement("input"), "focusout");

        viewport.height = 800;
        Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
        frames.flush();

        expect(rootVar("--vv-obstruction-bottom")).toBe("0px");
        expect(frames.queue).toHaveLength(1);
    });

    it("ignores focus on controls that raise no keyboard", () => {
        const frames = useDeferredFrames();
        init();

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        focus(checkbox);

        expect(frames.queue).toHaveLength(0);
    });

    it("removes the properties and stops listening on cleanup", () => {
        const cleanup = init();
        cleanup();

        expect(rootVar("--vv-height")).toBe("");

        viewport.height = 500;
        viewport.dispatchEvent(new Event("resize"));

        expect(rootVar("--vv-height")).toBe("");
    });

    it("is a no-op without the VisualViewport API", () => {
        vi.stubGlobal("visualViewport", undefined);

        expect(() => initVisualViewportUnits()()).not.toThrow();
        expect(rootVar("--vv-height")).toBe("");
    });
});
