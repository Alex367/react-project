import type { SelectedOrder, SelectionProps } from "./orderBoardTypes";
import { AnimatePresence, motion } from "framer-motion";
import Button from "@/components/ui/Button";
import { useState } from "react";
import DeleteConfirm from "./DeleteConfirm";
import { LiaExchangeAltSolid } from "react-icons/lia";
import { AiOutlineDelete } from "react-icons/ai";
import { RiCloseLine } from "react-icons/ri";
import ChangeStatus from "./ChangeStatus";
import { IoPauseOutline, IoPlayOutline } from "react-icons/io5";
import { GrStatusWarning } from "react-icons/gr";
import PauseOrder from "./PauseOrder";
import FailedOrder from "./FailedOrder";
import ResumeOrder from "./ResumeOrder";
import { useInfoUser } from "@/hooks/useInfoUser";

const ModalDiv = motion.div;

const ORDER_TRANSITIONS = {
    PLACED: ["DELIVERING", "CANCELLED"],
    DELIVERING: ["ACTIVE", "CANCELLED"],
    ACTIVE: ["RETURNING"],
    RETURNING: ["COMPLETED"],
};

function isAllNormal(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return true;
    return orders.every((order) => order.orderProcessingState === "NORMAL");
}

function isAllNormalOrHold(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return true;
    return orders.every((order) => order.orderProcessingState === "NORMAL" || order.orderProcessingState === "ON_HOLD");
}

function isAllOnHold(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return true;
    return orders.every((order) => order.orderProcessingState === "ON_HOLD");
}

function isAllFailed(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return true;
    return orders.every((order) => order.orderProcessingState === "FAILED");
}

/** Nothing to resume unless every selected order is actually paused or failed. */
function isAllOnHoldOrFailed(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return false;
    return orders.every((order) => order.orderProcessingState === "ON_HOLD" || order.orderProcessingState === "FAILED");
}

/** What anyone may resume: a hold, or a failure the step can repeat. */
function isAllResumableByAnyone(orders: SelectedOrder[]) {
    return orders.every(
        (order) =>
            order.orderProcessingState === "ON_HOLD" ||
            (order.orderProcessingState === "FAILED" && order.failureKind === "RETRYABLE"),
    );
}

function hasNoCompletedOrCancelled(orders: SelectedOrder[]) {
    if (!orders || orders.length === 0) return true;
    return !orders.some((order) => order.orderCategory === "COMPLETED" || order.orderCategory === "CANCELLED");
}

/** An ACTIVE or RETURNING order that is paused or failed must be resumed before its status can change. */
function hasBlockedActiveOrReturning(orders: SelectedOrder[]) {
    return orders.some(
        (order) =>
            (order.orderCategory === "ACTIVE" || order.orderCategory === "RETURNING") &&
            (order.orderProcessingState === "ON_HOLD" || order.orderProcessingState === "FAILED"),
    );
}

function ModalSelection({ selectedItems, setSelectedItems }: Readonly<SelectionProps>) {
    const [deleteConfirm, setDeleteConfirm] = useState(false);
    const [changeStatus, setChangeStatus] = useState(false);
    const [pauseOrder, setPauseOrder] = useState(false);
    const [failedOrder, setFailedOrder] = useState(false);
    const [resumeOrder, setResumeOrder] = useState(false);

    const { data: userInfoData } = useInfoUser();
    const isOwner = userInfoData?.role === "OWNER";

    function clearHandler() {
        setSelectedItems([]);
    }

    const allCompletedOrCancelled = selectedItems.every(
        (item) => item.orderCategory === "COMPLETED" || item.orderCategory === "CANCELLED",
    );

    const firstCategory = selectedItems[0]?.orderCategory;
    const isfirstCategoryOnHold = selectedItems[0]?.orderProcessingState === "ON_HOLD";
    const isfirstCategoryFailed = selectedItems[0]?.orderProcessingState === "FAILED";

    const sameCategory = selectedItems.every((item: SelectedOrder) => item.orderCategory === firstCategory);
    const availableMoveTargets = sameCategory
        ? ((ORDER_TRANSITIONS as Record<string, string[]>)[firstCategory ?? ""] ?? [])
        : [];

    const sameProcessingState = isAllNormal(selectedItems) || isAllOnHold(selectedItems) || isAllFailed(selectedItems);

    const isMoveDisabledChangeStatus =
        !sameCategory ||
        availableMoveTargets.length === 0 ||
        allCompletedOrCancelled ||
        !sameProcessingState ||
        hasBlockedActiveOrReturning(selectedItems);
    const isPauseDisabled = !(isAllNormal(selectedItems) && hasNoCompletedOrCancelled(selectedItems));
    const isFailedDisabled = !(isAllNormalOrHold(selectedItems) && hasNoCompletedOrCancelled(selectedItems));

    const isClosedSelection = !hasNoCompletedOrCancelled(selectedItems);
    const isResumeDisabled =
        isClosedSelection || !isAllOnHoldOrFailed(selectedItems) || !(isOwner || isAllResumableByAnyone(selectedItems));

    return (
        <>
            <div className="kb-dodge pointer-events-none fixed inset-x-0 bottom-kb-6 z-overlay flex justify-center px-4">
                <AnimatePresence>
                    <ModalDiv
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.3 }}
                        className="pointer-events-auto flex w-full flex-wrap items-center gap-2 rounded-large
                        border border-divider bg-content1 p-2 shadow-large sm:w-auto sm:flex-nowrap"
                    >
                        <Button
                            variant="danger-soft"
                            size="sm"
                            className="grow basis-[calc(50%-0.25rem)] sm:grow-0 sm:basis-auto"
                            isDisabled={!allCompletedOrCancelled}
                            onPress={() => setDeleteConfirm(true)}
                            startContent={<AiOutlineDelete className="hidden h-5 w-5 sm:inline-flex" />}
                        >
                            Delete ({selectedItems.length})
                        </Button>

                        <Button
                            variant="primary"
                            size="sm"
                            className="grow basis-[calc(50%-0.25rem)] sm:grow-0 sm:basis-auto"
                            isDisabled={isMoveDisabledChangeStatus}
                            onPress={() => setChangeStatus(true)}
                            startContent={<LiaExchangeAltSolid className="hidden h-5 w-5 sm:inline-flex" />}
                        >
                            Change Status
                        </Button>

                        <Button
                            variant="warning"
                            size="sm"
                            className="grow basis-[calc(50%-0.25rem)] sm:grow-0 sm:basis-auto"
                            isDisabled={isPauseDisabled}
                            onPress={() => setPauseOrder(true)}
                            startContent={<IoPauseOutline className="hidden h-5 w-5 sm:inline-flex" />}
                        >
                            Pause
                        </Button>

                        <Button
                            variant="danger"
                            size="sm"
                            className="grow basis-[calc(50%-0.25rem)] sm:grow-0 sm:basis-auto"
                            isDisabled={isFailedDisabled}
                            onPress={() => setFailedOrder(true)}
                            startContent={<GrStatusWarning className="hidden h-5 w-5 sm:inline-flex" />}
                        >
                            Failed
                        </Button>

                        <Button
                            variant="success"
                            size="sm"
                            className="grow basis-[calc(50%-0.25rem)] sm:grow-0 sm:basis-auto"
                            isDisabled={isResumeDisabled}
                            onPress={() => setResumeOrder(true)}
                            startContent={<IoPlayOutline className="hidden h-5 w-5 sm:inline-flex" />}
                        >
                            Resume
                        </Button>

                        {/* Sits beside the last action once the row wraps, rather than starting a row of its own. */}
                        <Button
                            variant="ghost"
                            isIconOnly
                            aria-label="Clear selection"
                            className="ml-auto shrink-0 sm:ml-0"
                            onPress={clearHandler}
                        >
                            <RiCloseLine className="h-5 w-5" />
                        </Button>
                    </ModalDiv>
                </AnimatePresence>
            </div>
            {deleteConfirm && (
                <DeleteConfirm
                    onClose={() => setDeleteConfirm((prev) => !prev)}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                />
            )}
            {changeStatus && (
                <ChangeStatus
                    onClose={() => setChangeStatus((prev) => !prev)}
                    availableMoveTargets={availableMoveTargets}
                    category={firstCategory ?? ""}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                    isOnHold={isfirstCategoryOnHold}
                    isFailed={isfirstCategoryFailed}
                />
            )}
            {pauseOrder && (
                <PauseOrder
                    onClose={() => setPauseOrder((prev) => !prev)}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                />
            )}
            {failedOrder && (
                <FailedOrder
                    onClose={() => setFailedOrder((prev) => !prev)}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                />
            )}
            {resumeOrder && (
                <ResumeOrder
                    onClose={() => setResumeOrder((prev) => !prev)}
                    selectedItems={selectedItems}
                    setSelectedItems={setSelectedItems}
                />
            )}
        </>
    );
}

export default ModalSelection;
