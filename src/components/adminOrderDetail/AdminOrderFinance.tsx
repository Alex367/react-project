import { useState, type ReactNode } from "react";
import { Spinner } from "@heroui/react";
import { IoCheckmarkCircleOutline, IoInformationCircleOutline, IoTimeOutline } from "react-icons/io5";
import type * as api from "@/api/shared/schema";
import Button, { type AppButtonVariant } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import HintTooltip from "@/components/ui/HintTooltip";
import SectionLabel from "@/components/ui/SectionLabel";
import { cx } from "@/components/ui/cx";
import { useOrderFinance } from "@/hooks/useOrderFinance";
import { useOrderMoneyActions } from "@/hooks/useOrderMoneyActions";
import PricingUtils from "@/util/PricingUtils";
import MoneyRow from "@/components/ui/MoneyRow";
import MoneyMovementModal, { type MovementKind } from "./MoneyMovementModal";

// Mirrors the backend's OrderFinanceRules: money follows the courier, so payments and the deposit
// open with DELIVERING, and the deposit is settled from RETURNING on. The backend keeps the final word.
const RECORDABLE_STATUSES = ["DELIVERING", "ACTIVE", "RETURNING", "COMPLETED"];
const SETTLEABLE_STATUSES = ["RETURNING", "COMPLETED"];

/**
 * One row per movement: the status window it opens in, how much of it is still
 * possible, what its button does, and why it cannot open yet. The remainders
 * are the same caps the backend enforces.
 */
const MOVEMENT_RULES: Record<
    MovementKind,
    {
        window: string[];
        remaining: (finance: api.OrderFinanceResponseDto) => bigint;
        openHint: string;
        closedHint: string;
    }
> = {
    recordPayment: {
        window: RECORDABLE_STATUSES,
        remaining: (finance) => BigInt(finance.due),
        openHint: "Cash the courier took for the rental, delivery and installation.",
        closedHint: "Payments open once the courier is on the way.",
    },
    receiveDeposit: {
        window: RECORDABLE_STATUSES,
        remaining: (finance) => BigInt(finance.depositCharged) - BigInt(finance.depositReceived),
        openHint: "The security deposit taken from the client at delivery.",
        closedHint: "The deposit is taken once the courier is on the way.",
    },
    returnDeposit: {
        window: SETTLEABLE_STATUSES,
        remaining: (finance) => BigInt(finance.depositHeld),
        openHint: "Give the held deposit back to the client at pickup.",
        closedHint: "The deposit is settled once the order is returning.",
    },
    withholdDeposit: {
        window: SETTLEABLE_STATUSES,
        remaining: (finance) => BigInt(finance.depositHeld),
        openHint: "Keep part of the held deposit as compensation for damage.",
        closedHint: "The deposit is settled once the order is returning.",
    },
};

/**
 * Whether a movement can possibly succeed right now: open, closed until its
 * status window comes, or exhausted with nothing left of it to record — the
 * page says so before the round trip.
 */
function movementAvailability(
    kind: MovementKind,
    status: string,
    finance: api.OrderFinanceResponseDto,
): "open" | "closed" | "exhausted" {
    const rule = MOVEMENT_RULES[kind];

    if (!rule.window.includes(status.toUpperCase())) return "closed";
    if (rule.remaining(finance) <= 0n) return "exhausted";
    return "open";
}

/**
 * What the movement would be in the ideal case, prefilled into the modal so the
 * common path is one click. Withholding has no ideal figure: the damage decides.
 */
function suggestedAmountFor(kind: MovementKind, finance: api.OrderFinanceResponseDto): string {
    if (kind === "withholdDeposit") return "";

    const remaining = MOVEMENT_RULES[kind].remaining(finance);
    return remaining > 0n ? remaining.toString() : "";
}

type Availability = ReturnType<typeof movementAvailability>;

const MOVEMENT_LABELS: Record<MovementKind, string> = {
    recordPayment: "Record payment",
    receiveDeposit: "Receive",
    returnDeposit: "Return",
    withholdDeposit: "Withhold",
};

// Taking money in comes before giving it back; withholding is never the default answer.
const PRIMARY_PRECEDENCE: MovementKind[] = ["recordPayment", "receiveDeposit", "returnDeposit"];

type HeadlineTone = "task" | "waiting" | "settled" | "none";

const HEADLINE_STYLES: Record<HeadlineTone, string> = {
    task: "text-base font-semibold text-foreground",
    waiting: "text-base font-medium text-foreground-600",
    settled: "text-base font-semibold text-success-700",
    none: "text-sm text-foreground-500",
};

interface Headline {
    text: string;
    tone: HeadlineTone;
}

/** The rental payment's standing in one line, phrased as the next step when there is one. */
function paymentHeadline(
    finance: api.OrderFinanceResponseDto,
    payment: Availability,
    money: (amount: bigint) => string,
): Headline {
    const due = BigInt(finance.due);

    if (due > 0n) {
        return payment === "open"
            ? { text: `Collect ${money(due)}`, tone: "task" }
            : { text: `${money(due)} due`, tone: "waiting" };
    }
    if (due < 0n) return { text: `Overpaid by ${money(-due)}`, tone: "none" };
    if (BigInt(finance.charged) <= 0n) return { text: "Nothing billed yet", tone: "none" };
    return { text: "Paid in full", tone: "settled" };
}

/**
 * The deposit's standing in one line. Late in the order a partly taken deposit
 * can be both topped up and settled, and then the line names both steps.
 */
function depositHeadline(
    finance: api.OrderFinanceResponseDto,
    receive: Availability,
    settle: Availability,
    money: (amount: bigint) => string,
): Headline {
    const toReceive = BigInt(finance.depositCharged) - BigInt(finance.depositReceived);
    const held = BigInt(finance.depositHeld);

    if (!hasDeposit(finance)) return { text: "No deposit on this order", tone: "none" };
    if (receive === "open" && settle === "open") {
        return { text: `Take deposit ${money(toReceive)} · settle ${money(held)} held`, tone: "task" };
    }
    if (receive === "open") return { text: `Take deposit ${money(toReceive)}`, tone: "task" };
    if (settle === "open") return { text: `Return or withhold ${money(held)}`, tone: "task" };
    if (held > 0n) return { text: `${money(held)} held`, tone: "waiting" };
    if (toReceive > 0n) return { text: `${money(toReceive)} not received yet`, tone: "waiting" };
    return { text: "Deposit settled", tone: "settled" };
}

/** Charged, or held after a correction: either way the deposit is part of this order's story. */
function hasDeposit(finance: api.OrderFinanceResponseDto) {
    return BigInt(finance.depositCharged) > 0n || BigInt(finance.depositHeld) > 0n;
}

/**
 * The movements that cannot open yet, grouped by their reason, so one quiet line
 * stands in for every button it replaces. An exhausted movement is left out: the
 * headline and the figures already say there is nothing left of it.
 */
function closedReasons(kinds: MovementKind[], availability: Record<MovementKind, Availability>) {
    const lines: { labels: string[]; hint: string }[] = [];

    for (const kind of kinds) {
        if (availability[kind] !== "closed") continue;

        const hint = MOVEMENT_RULES[kind].closedHint;
        const line = lines.find((existing) => existing.hint === hint);
        if (line) line.labels.push(MOVEMENT_LABELS[kind]);
        else lines.push({ labels: [MOVEMENT_LABELS[kind]], hint });
    }
    return lines;
}

function StatementHeadline({ headline }: Readonly<{ headline: Headline }>) {
    return (
        <p className={cx("mt-2 flex items-center gap-1.5", HEADLINE_STYLES[headline.tone])}>
            {headline.tone === "settled" && <IoCheckmarkCircleOutline aria-hidden className="h-5 w-5 shrink-0" />}
            {headline.text}
        </p>
    );
}

function Statement({
    title,
    headline,
    figures,
    kinds,
    availability,
    variantFor,
    onOpen,
    reasons,
    className,
}: Readonly<{
    title: string;
    headline: Headline;
    figures: ReactNode;
    kinds: MovementKind[];
    availability: Record<MovementKind, Availability>;
    variantFor: (kind: MovementKind) => AppButtonVariant;
    onOpen: (kind: MovementKind) => void;
    reasons: { labels: string[]; hint: string }[];
    className?: string;
}>) {
    const openKinds = kinds.filter((kind) => availability[kind] === "open");

    return (
        <section className={className}>
            <SectionLabel as="h3">{title}</SectionLabel>
            <StatementHeadline headline={headline} />
            <dl className="mt-3 max-w-xs space-y-2">{figures}</dl>

            {openKinds.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                    {openKinds.map((kind) => (
                        <HintTooltip key={kind} hint={MOVEMENT_RULES[kind].openHint}>
                            <Button size="sm" variant={variantFor(kind)} onPress={() => onOpen(kind)}>
                                {MOVEMENT_LABELS[kind]}
                            </Button>
                        </HintTooltip>
                    ))}
                </div>
            )}

            {reasons.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                    {reasons.map((reason) => (
                        <li key={reason.hint} className="flex items-start gap-2 text-xs text-foreground-500">
                            <IoTimeOutline aria-hidden className="mt-px h-4 w-4 shrink-0" />
                            <span>
                                <span className="font-medium text-foreground-600">{reason.labels.join(" · ")}:</span>{" "}
                                {reason.hint}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

/**
 * The order's money as the ledgers see it: what is billed, what was paid, and
 * the deposit's standing — each led by the next step it asks for. Only the
 * movements that can succeed right now get a button; the ones that open later
 * are named with the reason instead of sitting there disabled. The backend
 * keeps the final word, and a refusal surfaces in its own words.
 */
function AdminOrderFinance({
    orderNumber,
    orderStatus,
}: Readonly<{ orderNumber: api.OrderNumber; orderStatus: string }>) {
    const { orderFinanceData, isPending, isError, refetch } = useOrderFinance({ orderNumber });
    const { performMoneyActionAsync, isPending: isActing } = useOrderMoneyActions({ orderNumber });

    const [movement, setMovement] = useState<MovementKind | null>(null);

    if (isPending) {
        return (
            <Card className="flex items-center justify-center px-6 py-10">
                <Spinner color="primary" aria-label="Loading finance" />
            </Card>
        );
    }

    if (isError || !orderFinanceData) {
        return (
            <Card className="flex flex-col items-start gap-3 p-5 sm:p-6">
                <p className="text-sm text-foreground-500">We couldn&apos;t load the order&apos;s finance.</p>
                <Button size="sm" variant="secondary" onPress={() => refetch()}>
                    Try again
                </Button>
            </Card>
        );
    }

    const finance = orderFinanceData;
    const currency = finance.currency;
    const money = (amount: bigint) => PricingUtils.formatMoney(Number(amount), currency);

    const availability: Record<MovementKind, Availability> = {
        recordPayment: movementAvailability("recordPayment", orderStatus, finance),
        receiveDeposit: movementAvailability("receiveDeposit", orderStatus, finance),
        returnDeposit: movementAvailability("returnDeposit", orderStatus, finance),
        withholdDeposit: movementAvailability("withholdDeposit", orderStatus, finance),
    };

    const primaryKind = PRIMARY_PRECEDENCE.find((kind) => availability[kind] === "open");
    const variantFor = (kind: MovementKind): AppButtonVariant => {
        if (kind === "withholdDeposit") return "warning-soft";
        return kind === primaryKind ? "primary" : "secondary";
    };

    // No window ever includes a cancelled order, and a deposit-free order never takes one, so "opens once…"
    // would promise a step that never comes.
    const isCancelled = orderStatus.toUpperCase() === "CANCELLED";
    const paymentKinds: MovementKind[] = ["recordPayment"];
    const depositKinds: MovementKind[] = ["receiveDeposit", "returnDeposit", "withholdDeposit"];

    return (
        <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Finance</h2>

            {/* Separate statements, not one long row: the payment figures and the deposit figures are
                different stories, and each group carries the actions that move its own numbers. The result
                keeps the deposit out — the client's money is never income. */}
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
                <Statement
                    title="Rental payment"
                    headline={paymentHeadline(finance, availability.recordPayment, money)}
                    figures={
                        <>
                            <MoneyRow label="Charged" amount={finance.charged} currency={currency} />
                            <MoneyRow label="Paid" amount={finance.paid} currency={currency} />
                            <MoneyRow
                                label="Due"
                                amount={finance.due}
                                currency={currency}
                                emphasized
                                warnWhenPositive
                            />
                        </>
                    }
                    kinds={paymentKinds}
                    availability={availability}
                    variantFor={variantFor}
                    onOpen={setMovement}
                    reasons={isCancelled ? [] : closedReasons(paymentKinds, availability)}
                />

                <Statement
                    title="Deposit"
                    headline={depositHeadline(finance, availability.receiveDeposit, availability.returnDeposit, money)}
                    figures={
                        <>
                            <MoneyRow label="Charged" amount={finance.depositCharged} currency={currency} />
                            <MoneyRow
                                label="Held"
                                amount={finance.depositHeld}
                                currency={currency}
                                emphasized
                                warnWhenPositive
                            />
                            <MoneyRow label="Withheld" amount={finance.depositWithheld} currency={currency} />
                        </>
                    }
                    kinds={depositKinds}
                    availability={availability}
                    variantFor={variantFor}
                    onOpen={setMovement}
                    reasons={isCancelled || !hasDeposit(finance) ? [] : closedReasons(depositKinds, availability)}
                    className="border-t border-divider pt-6 sm:border-none sm:pt-0"
                />
            </div>

            {isCancelled && (
                <p className="mt-4 flex items-start gap-2 text-xs text-foreground-500">
                    <IoInformationCircleOutline aria-hidden className="mt-px h-4 w-4 shrink-0" />
                    Money actions are closed for a cancelled order.
                </p>
            )}

            <section className="mt-6 border-t border-divider pt-5">
                <SectionLabel as="h3" className="mb-3">
                    Result
                </SectionLabel>
                <dl className="grid gap-2 sm:grid-cols-2 sm:gap-x-8">
                    <MoneyRow
                        label="Earned"
                        amount={(BigInt(finance.charged) + BigInt(finance.depositWithheld)).toString()}
                        currency={currency}
                        emphasized
                    />
                    <MoneyRow
                        label="Collected"
                        amount={(BigInt(finance.paid) + BigInt(finance.depositWithheld)).toString()}
                        currency={currency}
                    />
                </dl>
                <p className="mt-3 text-xs text-foreground-500">
                    Rental, delivery and installation plus any withheld deposit. The client&apos;s deposit itself is
                    never income.
                </p>
            </section>

            {movement && (
                <MoneyMovementModal
                    kind={movement}
                    orderNumber={orderNumber}
                    currency={currency}
                    suggestedAmount={suggestedAmountFor(movement, finance)}
                    onClose={() => setMovement(null)}
                    performMoneyActionAsync={performMoneyActionAsync}
                    isPending={isActing}
                />
            )}
        </Card>
    );
}

export default AdminOrderFinance;
