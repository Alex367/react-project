// Mirrors the backend HtmlPolicy. The server already sanitizes; this is a second, independent pass so a change or
// regression on the backend cannot turn the chat bubble into an XSS sink.
const ALLOWED_TAGS = new Set([
    "P",
    "BR",
    "HR",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "UL",
    "OL",
    "LI",
    "EM",
    "STRONG",
    "BLOCKQUOTE",
    "A",
    "TABLE",
    "THEAD",
    "TBODY",
    "TR",
    "TH",
    "TD",
    "PRE",
    "CODE",
]);

// Everything else is dropped, which is what removes event handlers such as onerror and onclick.
const ALLOWED_ATTRIBUTES: Record<string, Set<string>> = {
    A: new Set(["href", "title"]),
    TH: new Set(["align"]),
    TD: new Set(["align"]),
};

const ALLOWED_SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);

// Tags whose text is code rather than prose, so it goes with the tag instead of being kept.
const DROP_WITH_CONTENT = new Set(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE", "NOSCRIPT"]);

const LINK_REL = "noopener noreferrer nofollow";

export interface ChatMessage {
    text?: string;
    format?: string;
}

export interface RenderedMessage {
    html: string | null;
    text: string;
}

function isSafeHref(value: string | null | undefined): boolean {
    const href = (value || "").trim();

    if (!href) return false;
    // Relative and fragment targets carry no scheme and cannot execute.
    if (href.startsWith("/") || href.startsWith("#")) return true;

    try {
        return ALLOWED_SCHEMES.has(new URL(href, window.location.origin).protocol);
    } catch {
        return false;
    }
}

function unwrap(element: Element): void {
    const parent = element.parentNode;
    if (!parent) return;

    while (element.firstChild) {
        parent.insertBefore(element.firstChild, element);
    }
    element.remove();
}

function scrub(element: Element): void {
    // Snapshot first: the list is live and the loop reparents nodes.
    [...element.children].forEach(scrub);

    if (DROP_WITH_CONTENT.has(element.tagName)) {
        element.remove();
        return;
    }

    if (!ALLOWED_TAGS.has(element.tagName)) {
        unwrap(element);
        return;
    }

    const allowed = ALLOWED_ATTRIBUTES[element.tagName] || new Set<string>();
    [...element.attributes].forEach(({ name }) => {
        if (!allowed.has(name.toLowerCase())) {
            element.removeAttribute(name);
        }
    });

    if (element.tagName === "A") {
        if (!isSafeHref(element.getAttribute("href"))) {
            unwrap(element);
            return;
        }
        element.setAttribute("target", "_blank");
        element.setAttribute("rel", LINK_REL);
    }
}

const ChatHtmlUtils = {
    /**
     * Reduces server-rendered answer HTML to the allowlist above.
     * Returns HTML safe for dangerouslySetInnerHTML, empty when nothing renderable remains.
     */
    sanitize(html: string): string {
        if (typeof html !== "string" || !html.trim()) return "";

        // DOMParser builds an inert document: scripts do not run and images are not fetched.
        const parsed = new DOMParser().parseFromString(html, "text/html");
        [...parsed.body.children].forEach(scrub);

        return parsed.body.innerHTML;
    },

    /**
     * Decides how one message should be rendered. Anything other than an explicit `html` format is treated as plain
     * text, so older responses and locally generated messages keep working.
     */
    render(message: ChatMessage | null | undefined): RenderedMessage {
        const text = message?.text ?? "";

        if (message?.format !== "html") return { html: null, text };

        const html = this.sanitize(text);
        // Markup that sanitizes down to nothing still had prose in it; show that rather than an empty bubble.
        return html ? { html, text: "" } : { html: null, text: this.toPlainText(text) };
    },

    /** Strips markup, for the case where nothing survives the allowlist. */
    toPlainText(html: string): string {
        if (typeof html !== "string" || !html.trim()) return "";

        const parsed = new DOMParser().parseFromString(html, "text/html");
        DROP_WITH_CONTENT.forEach((tag) => parsed.body.querySelectorAll(tag.toLowerCase()).forEach((n) => n.remove()));

        return (parsed.body.textContent || "").trim();
    },
};

export default ChatHtmlUtils;
