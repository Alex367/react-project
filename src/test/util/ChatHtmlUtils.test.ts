import { describe, expect, it } from "vitest";
import ChatHtmlUtils from "@/util/ChatHtmlUtils";

describe("sanitize — allowed content", () => {
    it("keeps the formatting tags the chat renders", () => {
        const html = "<p>Delivery is <strong>free</strong></p><ul><li>Bali</li></ul>";

        expect(ChatHtmlUtils.sanitize(html)).toBe(html);
    });

    it("keeps table alignment attributes", () => {
        const html = '<table><tbody><tr><td align="right">150000</td></tr></tbody></table>';

        expect(ChatHtmlUtils.sanitize(html)).toContain('align="right"');
    });

    it("keeps the text of a tag that is not on the allowlist", () => {
        expect(ChatHtmlUtils.sanitize("<div><span>Delivery is free</span></div>")).toBe("Delivery is free");
    });

    it("returns nothing for an empty or blank input", () => {
        expect(ChatHtmlUtils.sanitize("")).toBe("");
        expect(ChatHtmlUtils.sanitize("   ")).toBe("");
    });
});

describe("sanitize — dangerous content", () => {
    it("drops a script element together with its code", () => {
        expect(ChatHtmlUtils.sanitize("<p>Hi</p><script>alert(1)</script>")).toBe("<p>Hi</p>");
    });

    it("drops a script nested inside allowed markup", () => {
        expect(ChatHtmlUtils.sanitize("<p>Hi<script>alert(1)</script></p>")).toBe("<p>Hi</p>");
    });

    it("drops iframes, objects and embeds with their content", () => {
        const html = "<iframe src='evil'></iframe><object></object><embed>";

        expect(ChatHtmlUtils.sanitize(html)).toBe("");
    });

    it("strips inline event handlers from an allowed tag", () => {
        const sanitized = ChatHtmlUtils.sanitize('<p onclick="steal()">Hi</p>');

        expect(sanitized).toBe("<p>Hi</p>");
    });

    it("strips event handlers carried by a tag that gets unwrapped", () => {
        const sanitized = ChatHtmlUtils.sanitize('<img src="x" onerror="steal()">Hi');

        expect(sanitized).not.toContain("onerror");
        expect(sanitized).not.toContain("<img");
    });

    it("strips style attributes from allowed tags", () => {
        expect(ChatHtmlUtils.sanitize('<p style="position:fixed">Hi</p>')).toBe("<p>Hi</p>");
    });
});

describe("sanitize — links", () => {
    it("keeps an https link and forces a safe target", () => {
        const sanitized = ChatHtmlUtils.sanitize('<a href="https://wa.me/628123456789">WhatsApp</a>');

        expect(sanitized).toContain('href="https://wa.me/628123456789"');
        expect(sanitized).toContain('target="_blank"');
        expect(sanitized).toContain('rel="noopener noreferrer nofollow"');
    });

    it("keeps mailto and tel links", () => {
        expect(ChatHtmlUtils.sanitize('<a href="mailto:support@example.com">Mail</a>')).toContain("mailto:");
        expect(ChatHtmlUtils.sanitize('<a href="tel:+6281234567890">Call</a>')).toContain("tel:");
    });

    it("keeps relative and fragment links", () => {
        expect(ChatHtmlUtils.sanitize('<a href="/support">Support</a>')).toContain('href="/support"');
        expect(ChatHtmlUtils.sanitize('<a href="#top">Top</a>')).toContain('href="#top"');
    });

    it("unwraps a javascript: link but keeps its text", () => {
        expect(ChatHtmlUtils.sanitize('<a href="javascript:alert(1)">Click me</a>')).toBe("Click me");
    });

    it("unwraps a data: link", () => {
        expect(ChatHtmlUtils.sanitize('<a href="data:text/html,<script>alert(1)</script>">Click</a>')).toBe("Click");
    });

    it("unwraps a link whose target cannot be parsed as a URL", () => {
        expect(ChatHtmlUtils.sanitize('<a href="http://%%">Click</a>')).toBe("Click");
    });

    it("unwraps a link with no target at all", () => {
        expect(ChatHtmlUtils.sanitize("<a>Click me</a>")).toBe("Click me");
    });

    it("drops the title of a link it refuses to keep", () => {
        expect(ChatHtmlUtils.sanitize('<a href="javascript:alert(1)" title="hi">Click</a>')).toBe("Click");
    });
});

describe("render", () => {
    it("passes a plain-text message through untouched", () => {
        expect(ChatHtmlUtils.render({ text: "Hi <b>there</b>" })).toEqual({
            html: null,
            text: "Hi <b>there</b>",
        });
    });

    it("treats a message without a format as plain text", () => {
        expect(ChatHtmlUtils.render({ text: "Hi", format: "markdown" })).toEqual({ html: null, text: "Hi" });
    });

    it("sanitizes a message the server marked as html", () => {
        expect(ChatHtmlUtils.render({ text: "<p>Hi</p><script>alert(1)</script>", format: "html" })).toEqual({
            html: "<p>Hi</p>",
            text: "",
        });
    });

    it("renders nothing when the whole message sanitizes away", () => {
        expect(ChatHtmlUtils.render({ text: "<script>alert(1)</script>", format: "html" })).toEqual({
            html: null,
            text: "",
        });
    });

    it("handles a missing message", () => {
        expect(ChatHtmlUtils.render(null)).toEqual({ html: null, text: "" });
        expect(ChatHtmlUtils.render(undefined)).toEqual({ html: null, text: "" });
    });
});

describe("toPlainText", () => {
    it("keeps the prose and drops the markup", () => {
        expect(ChatHtmlUtils.toPlainText("<p>Delivery is <strong>free</strong></p>")).toBe("Delivery is free");
    });

    it("drops script content rather than exposing it as text", () => {
        expect(ChatHtmlUtils.toPlainText("<p>Hi</p><script>alert(1)</script>")).toBe("Hi");
    });

    it("returns nothing for an empty or blank input", () => {
        expect(ChatHtmlUtils.toPlainText("")).toBe("");
        expect(ChatHtmlUtils.toPlainText("   ")).toBe("");
    });
});
