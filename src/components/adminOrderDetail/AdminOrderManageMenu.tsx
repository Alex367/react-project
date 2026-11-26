import type { ReactNode } from "react";
import {
    Button as HeroButton,
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownSection,
    DropdownTrigger,
} from "@heroui/react";
import { AiOutlineDelete, AiOutlineUndo } from "react-icons/ai";
import { GrStatusWarning } from "react-icons/gr";
import { IoChevronDown, IoPauseOutline, IoPlayOutline } from "react-icons/io5";
import type { ManageAction, ManageMenuModel } from "./adminOrderRules";

const ACTIONS: Record<ManageAction, { label: string; description: string; icon: ReactNode }> = {
    resume: {
        label: "Resume",
        description: "Return a held or failed order to normal processing.",
        icon: <IoPlayOutline aria-hidden className="h-5 w-5" />,
    },
    pause: {
        label: "Pause",
        description: "Put the order on hold with a reason; the customer is notified.",
        icon: <IoPauseOutline aria-hidden className="h-5 w-5" />,
    },
    fail: {
        label: "Mark failed",
        description: "Mark the order as failed — retryable, or final for owner review.",
        icon: <GrStatusWarning aria-hidden className="h-5 w-5" />,
    },
    undo: {
        label: "Undo last change",
        description: "Owner only: step the order back over its last status change.",
        icon: <AiOutlineUndo aria-hidden className="h-5 w-5" />,
    },
    delete: {
        label: "Delete order",
        description: "Completed or cancelled orders only. This cannot be undone.",
        icon: <AiOutlineDelete aria-hidden className="h-5 w-5" />,
    },
};

/**
 * The order's rare and exceptional actions behind one quiet trigger, so the page
 * leads with its figures rather than a row of coloured buttons. Items that do not
 * apply stay listed but off, which still tells the admin the action exists.
 */
function AdminOrderManageMenu({
    model,
    onAction,
}: Readonly<{
    model: ManageMenuModel;
    onAction: (action: ManageAction) => void;
}>) {
    return (
        <Dropdown placement="bottom-end">
            <DropdownTrigger>
                {/* Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
                    own Button by reference, and a wrapper silently loses the onPress contract. */}
                <HeroButton
                    variant="bordered"
                    radius="md"
                    className="h-11 border-1 border-default-200 bg-content1 px-4 text-sm font-medium text-foreground hover:bg-content2"
                    endContent={<IoChevronDown aria-hidden className="h-4 w-4 text-foreground-500" />}
                >
                    Manage order
                </HeroButton>
            </DropdownTrigger>
            <DropdownMenu
                aria-label="Manage order"
                disabledKeys={model.disabled}
                onAction={(key) => onAction(key as ManageAction)}
                itemClasses={{ base: "min-h-11 gap-3 py-2", description: "whitespace-normal text-foreground-500" }}
                className="w-72"
            >
                <DropdownSection title="Processing" showDivider>
                    {model.processing.map((action) => (
                        <DropdownItem
                            key={action}
                            description={ACTIONS[action].description}
                            startContent={ACTIONS[action].icon}
                        >
                            {ACTIONS[action].label}
                        </DropdownItem>
                    ))}
                </DropdownSection>
                <DropdownSection aria-label="Removal">
                    <DropdownItem
                        key="delete"
                        color="danger"
                        className="text-danger-600"
                        description={ACTIONS.delete.description}
                        startContent={ACTIONS.delete.icon}
                    >
                        {ACTIONS.delete.label}
                    </DropdownItem>
                </DropdownSection>
            </DropdownMenu>
        </Dropdown>
    );
}

export default AdminOrderManageMenu;
