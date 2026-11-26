import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initKeyboardDismissGuard } from "@/util/KeyboardDismissGuard";

let cleanup: () => void;

/** jsdom has no matchMedia, so the tests decide what pointer the device has. */
function usePointer(type: "coarse" | "fine") {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes(type) }));
}

/** Builds a dialog holding one field, mirroring what react-aria renders. */
function renderDialog(field: HTMLElement) {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.tabIndex = -1;
    dialog.append(field);
    document.body.append(dialog);
    return dialog;
}

/** Fires the focusout the browser sends when focus lands nowhere. */
function blurToNowhere(field: HTMLElement, relatedTarget: HTMLElement | null = null) {
    field.dispatchEvent(new FocusEvent("focusout", { bubbles: true, relatedTarget }));
}

beforeEach(() => {
    usePointer("coarse");
    cleanup = initKeyboardDismissGuard();
});

afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
});

describe("initKeyboardDismissGuard", () => {
    it("parks focus on the dialog so the keyboard is not reopened", () => {
        const input = document.createElement("input");
        const dialog = renderDialog(input);

        blurToNowhere(input);

        // Focus stays inside the dialog, so the trap has no reason to restore the field.
        expect(document.activeElement).toBe(dialog);
    });

    it("leaves ordinary focus moves alone", () => {
        const input = document.createElement("input");
        const dialog = renderDialog(input);
        const next = document.createElement("button");
        dialog.append(next);

        blurToNowhere(input, next);

        expect(document.activeElement).not.toBe(dialog);
    });

    it("ignores controls that raise no keyboard", () => {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        const dialog = renderDialog(checkbox);

        blurToNowhere(checkbox);

        expect(document.activeElement).not.toBe(dialog);
    });

    it("stays out of the way on a fine pointer, where the trap's restore is wanted", () => {
        usePointer("fine");
        const input = document.createElement("input");
        const dialog = renderDialog(input);

        blurToNowhere(input);

        expect(document.activeElement).not.toBe(dialog);
    });

    it("does nothing outside a dialog, where no trap fights the dismissal", () => {
        const textarea = document.createElement("textarea");
        document.body.append(textarea);

        expect(() => blurToNowhere(textarea)).not.toThrow();
        expect(document.activeElement).toBe(document.body);
    });

    it("stops guarding after cleanup", () => {
        const input = document.createElement("input");
        const dialog = renderDialog(input);

        cleanup();
        blurToNowhere(input);

        expect(document.activeElement).not.toBe(dialog);
    });
});
