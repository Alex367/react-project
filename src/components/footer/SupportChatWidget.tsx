import React, { useEffect, useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import { useChatSupport } from "@/hooks/useChatSupport";
import { IoCloseOutline, IoContractOutline, IoExpandOutline, IoSparklesOutline } from "react-icons/io5";
import { RiSendPlaneLine } from "react-icons/ri";
import { AnimatePresence, motion } from "framer-motion";
import { lockDocumentScroll } from "@/util/DocumentScrollLock";
import ChatHtmlUtils from "@/util/ChatHtmlUtils";
import { ANSWER_PROSE } from "@/util/ChatStyleUtils";
import type * as api from "@/api/shared/schema";
import { formatTimeLeft } from "@/util/GlobalFunctions";

interface ChatMessage {
    id: number;
    role: "user" | "assistant";
    text: string;
    format?: string;
}

/** The backend also returns `format` and `conversationId`; the OpenAPI spec does not declare them yet. */
type ChatAnswer = api.ChatResponseDto & { format?: string; conversationId?: string };

const MotionDiv = motion.div;

function MessageBubble({ message }: Readonly<{ message: ChatMessage }>) {
    const isUser = message.role === "user";
    // User text is never treated as HTML; only the backend answer can be.
    const { html, text } = isUser ? { html: null, text: message.text } : ChatHtmlUtils.render(message);

    const className = [
        "max-w-[85%] rounded-large px-3 py-2 text-sm",
        isUser
            ? "bg-primary text-primary-foreground rounded-br-sm"
            : "border border-divider bg-content1 text-foreground rounded-bl-sm",
        html ? ANSWER_PROSE : "whitespace-pre-wrap break-words",
    ].join(" ");

    return (
        <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
            {html ? (
                <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
                <div className={className}>{text}</div>
            )}
        </div>
    );
}

function SupportChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [message, setMessage] = useState("");
    const [conversationId, setConversationId] = useState<string | undefined>(undefined);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 1,
            role: "assistant",
            text: "Hello! How can we help you today?",
        },
    ]);
    const { chatSupportMessage, isPending, chatSecondsLeft, isRateLimited } = useChatSupport();

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Keys have to stay unique, and a send plus its answer can land in the same millisecond.
    const lastMessageIdRef = useRef(1);
    const nextMessageId = () => {
        lastMessageIdRef.current += 1;
        return lastMessageIdRef.current;
    };

    const canSend = useMemo(() => message.trim().length > 0 && !isPending, [message, isPending]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "end",
        });
    }, [messages, isPending]);

    // The composer starts one row tall and grows with the draft; the cap is a CSS
    // max-height, so this only ever sets the height the content actually wants.
    useEffect(() => {
        const field = textareaRef.current;
        if (!field) return;
        field.style.height = "auto";
        field.style.height = `${field.scrollHeight}px`;
    }, [message, isOpen]);

    // Mirrors the widths at which the chat becomes a full-screen sheet.
    const [isSheet, setIsSheet] = useState(false);
    useEffect(() => {
        const query = window.matchMedia("(max-width: 639.98px), (max-height: 500px)");
        const sync = () => setIsSheet(query.matches);
        sync();
        query.addEventListener("change", sync);
        return () => query.removeEventListener("change", sync);
    }, []);

    useEffect(() => {
        if (!(isOpen && isSheet)) return;
        const unlock = lockDocumentScroll();
        // The strip iOS paints below the layout viewport takes its colour from the root
        // element — nothing we render reaches it — so match the sheet and the seam beside
        // the keyboard's accessory bar disappears.
        const root = document.documentElement;
        const previousBackground = root.style.backgroundColor;
        root.style.backgroundColor = "hsl(var(--heroui-content1))";
        return () => {
            root.style.backgroundColor = previousBackground;
            unlock();
        };
    }, [isOpen, isSheet]);

    function submitMessage() {
        const trimmed = message.trim();

        if (!trimmed || isPending) return;

        const userMessage = {
            id: nextMessageId(),
            role: "user",
            text: trimmed,
        } satisfies ChatMessage;

        setMessages((prev) => [...prev, userMessage]);
        setMessage("");

        chatSupportMessage(
            { message: trimmed, conversationId },
            {
                onSuccess: (data: ChatAnswer | undefined) => {
                    const answer = data?.answer?.trim();

                    if (data?.conversationId) {
                        setConversationId(data.conversationId);
                    }

                    setMessages((prev) => [
                        ...prev,
                        {
                            id: nextMessageId(),
                            role: "assistant",
                            text: answer || "Thanks. We received your message.", // A missing or unknown format means plain text, so the fallback above renders correctly.
                            format: answer ? data?.format : undefined,
                        },
                    ]);
                },
                onError: () => {
                    setMessages((prev) => [
                        ...prev,
                        {
                            id: nextMessageId(),
                            role: "assistant",
                            text: "Sorry, something went wrong. Please try again.",
                        },
                    ]);
                },
            },
        );
    }

    const closeChat = () => setIsOpen(false);
    const toggleChat = () => setIsOpen((prev) => !prev);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        submitMessage();
    }

    function handleKeyDown(e: React.KeyboardEvent) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submitMessage();
        }
    }

    return (
        <div
            className={cx(
                "fixed z-nav flex flex-col items-end gap-3",
                // Open on a phone the chat is one solid canvas painted by this layer, so a stale
                // viewport reading can only shift the sheet inside it, never expose the page. The
                // corner offsets have to go while it is the canvas, or they leave a strip of page
                // down the edge — which is why this switches on state instead of stacking variants.
                isOpen && isSheet ? "inset-0 bg-content1" : "bottom-kb-6 right-4 md:right-6",
            )}
        >
            <AnimatePresence>
                {isOpen && (
                    <MotionDiv
                        initial={{ opacity: 0, y: 16, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        // Closing drops the canvas this container paints, so an animated sheet would be
                        // stranded in the collapsed launcher box. Only the desktop popover exits.
                        exit={isSheet ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className={cx(
                            "flex min-h-0 flex-col overflow-hidden bg-content1",
                            isSheet
                                ? // The sheet takes the whole canvas, spanning the band the keyboard leaves
                                  // visible. Switching on state instead of `max-sm:`/`sm:short:` is what keeps
                                  // the floating caps below off a phone held in landscape, where both applied
                                  // and clamped the sheet to a sliver.
                                  "absolute inset-x-0 top-vv h-vv"
                                : [
                                      "w-[calc(100vw-2rem)] rounded-large border border-divider shadow-large",
                                      // Clears the launcher button below; 7.5rem is that gap.
                                      "max-h-[calc(theme(height.vv)_-_7.5rem)]",
                                      isExpanded ? "h-[85vh] max-w-2xl" : "max-w-md",
                                  ],
                        )}
                    >
                        <div className="flex shrink-0 items-center gap-2 border-b border-divider px-3 py-1.5 max-sm:px-4 short:py-1">
                            <IoSparklesOutline className="h-4 w-4 shrink-0 text-foreground-500" />

                            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold tracking-tight">AI Support</h2>

                            <Button
                                variant="ghost"
                                size="sm"
                                aria-label={isExpanded ? "Collapse chat" : "Expand chat"}
                                onPress={() => setIsExpanded((prev) => !prev)}
                                isIconOnly
                                // A sheet already fills the screen, so there is nothing to expand into.
                                className={cx("text-foreground-500", isSheet && "hidden")}
                            >
                                {isExpanded ? (
                                    <IoContractOutline className="h-5 w-5" />
                                ) : (
                                    <IoExpandOutline className="h-5 w-5" />
                                )}
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                aria-label="Close support chat"
                                onPress={closeChat}
                                isIconOnly
                                // A phone needs the full 44px target; the sheet has the room for it.
                                className="text-foreground-500 max-sm:h-11 max-sm:w-11 max-sm:min-w-11"
                            >
                                <IoCloseOutline className="h-5 w-5" />
                            </Button>
                        </div>

                        <div
                            className={cx(
                                "space-y-2.5 overflow-y-auto bg-content2 px-3 py-3 max-sm:px-4 short:py-2",
                                // A sheet fills its canvas; only the floating window is sized to its content.
                                isSheet || isExpanded ? "min-h-0 flex-1" : "max-h-96 min-h-[240px]",
                            )}
                        >
                            {messages.map((item) => (
                                <MessageBubble key={item.id} message={item} />
                            ))}

                            {isPending && (
                                <div className="flex justify-start">
                                    <div className="rounded-large rounded-bl-sm border border-divider bg-content1 px-3 py-2 text-sm text-foreground-500">
                                        Typing...
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <form onSubmit={handleSubmit} className="shrink-0 border-t border-divider bg-content1 p-2">
                            <label htmlFor="support-chat-message" className="sr-only">
                                Type your message
                            </label>
                            {/* The send key belongs to the field, but spelling it out on screen costs a
                                whole row; the button carries it as a tooltip instead. */}
                            <p id="support-chat-hint" className="sr-only">
                                Press Enter to send, Shift + Enter for a new line.
                            </p>

                            <div className="flex items-center gap-1 rounded-medium border border-default-200 bg-content1 pr-1 transition focus-within:border-default-400">
                                {isRateLimited ? (
                                    <p className="w-full text-center text-sm font-medium text-warning-700 py-4">
                                        Too many messages, try again in{" "}
                                        <span className="font-semibold tabular-nums">
                                            {formatTimeLeft(chatSecondsLeft)}
                                        </span>
                                    </p>
                                ) : (
                                    <>
                                        <textarea
                                            id="support-chat-message"
                                            ref={textareaRef}
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            // The hint is not rendered on screen; a referenced description is announced anyway.
                                            aria-describedby="support-chat-hint"
                                            placeholder="Ask anything..."
                                            rows={1}
                                            // 16px on phones keeps iOS Safari from zooming into the focused field.
                                            className="block max-h-32 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-3 text-base text-foreground outline-none placeholder:text-foreground-400 sm:text-sm short:max-h-14 short:py-2"
                                        />

                                        <Button
                                            type="submit"
                                            size="sm"
                                            isIconOnly
                                            isDisabled={!canSend}
                                            aria-label="Send message"
                                            title="Send — Enter, Shift + Enter for a new line"
                                            className="shrink-0"
                                        >
                                            <RiSendPlaneLine className="h-4 w-4" />
                                        </Button>
                                    </>
                                )}
                            </div>
                        </form>
                    </MotionDiv>
                )}
            </AnimatePresence>

            {/* The pill shape the service uses for its controls, but filled: a bordered one floating
                over the page reads as part of it. The mark matches the panel header it opens. */}
            <Button
                onPress={toggleChat}
                startContent={<IoSparklesOutline className="h-4 w-4 text-primary-foreground/70" />}
                className={cx("rounded-full shadow-medium", isOpen && isSheet && "hidden")}
            >
                AI support
            </Button>
        </div>
    );
}

export default SupportChatWidget;
