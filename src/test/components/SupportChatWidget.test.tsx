import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SupportChatWidget from "@/components/footer/SupportChatWidget";

const { send } = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("@/hooks/useChatSupport", () => ({
    useChatSupport: () => ({ chatSupportMessage: send, isPending: false }),
}));

/** jsdom has no matchMedia, so the tests decide whether the chat is a sheet. */
function stubViewport({ sheet }: { sheet: boolean }) {
    vi.stubGlobal("matchMedia", () => ({
        matches: sheet,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
}

const field = () => screen.queryByLabelText("Type your message");
const launcher = () => screen.getByRole("button", { name: /AI support/i });
const closeButton = () => screen.getByRole("button", { name: "Close support chat" });
const composer = () => field()?.closest("form") as HTMLElement;

function openChat() {
    fireEvent.click(launcher());
}

function advance(ms: number) {
    act(() => void vi.advanceTimersByTime(ms));
}

beforeEach(() => {
    vi.useFakeTimers();
    // jsdom implements neither, and the widget scrolls its transcript and pins the page.
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal("scrollTo", vi.fn());
    stubViewport({ sheet: true });
});

afterEach(() => {
    // Unmount first: releasing the scroll lock calls scrollTo, which has to still be the stub.
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

describe("SupportChatWidget", () => {
    it("opens on press and closes again from the header", () => {
        render(<SupportChatWidget />);
        expect(field()).not.toBeInTheDocument();

        openChat();
        expect(field()).toBeInTheDocument();

        fireEvent.click(closeButton());
        expect(field()).not.toBeInTheDocument();
    });

    it("stays shut when the pointer only passes over it", () => {
        render(<SupportChatWidget />);

        fireEvent.mouseEnter(launcher().closest("div.fixed") as HTMLElement);
        advance(2000);

        expect(field()).not.toBeInTheDocument();
    });

    it("sends a trimmed draft and ignores an empty one", () => {
        render(<SupportChatWidget />);
        openChat();

        fireEvent.submit(composer());
        expect(send).not.toHaveBeenCalled();

        fireEvent.change(field() as HTMLElement, { target: { value: "  hello  " } });
        fireEvent.submit(composer());

        expect(send).toHaveBeenCalledWith(expect.objectContaining({ message: "hello" }), expect.anything());
    });

    it("sends on Enter and keeps Shift + Enter for a new line", () => {
        render(<SupportChatWidget />);
        openChat();
        fireEvent.change(field() as HTMLElement, { target: { value: "draft" } });

        fireEvent.keyDown(field() as HTMLElement, { key: "Enter", shiftKey: true });
        expect(send).not.toHaveBeenCalled();

        fireEvent.keyDown(field() as HTMLElement, { key: "Enter" });
        expect(send).toHaveBeenCalledTimes(1);
    });

    it("describes the message field with the send-key hint", () => {
        render(<SupportChatWidget />);
        openChat();

        expect(field()).toHaveAccessibleDescription(/Enter/);
    });

    it("keys every message apart, even when a whole exchange lands in one millisecond", () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        send.mockImplementation((_variables, { onSuccess }) => onSuccess({ answer: "An answer." }));

        render(<SupportChatWidget />);
        openChat();

        // Fake timers freeze Date.now, so timestamp ids would repeat across the two exchanges.
        for (const text of ["first", "second"]) {
            fireEvent.change(field() as HTMLElement, { target: { value: text } });
            fireEvent.submit(composer());
        }

        expect(screen.getAllByText("An answer.")).toHaveLength(2);
        expect(consoleError.mock.calls.flat().join(" ")).not.toMatch(/same key/i);
    });
});
