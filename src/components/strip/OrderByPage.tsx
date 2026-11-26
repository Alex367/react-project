import type { Selection } from "@heroui/react";
import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";

// Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
// own Button by reference, and a wrapper silently loses the onPress contract.

interface OrderByPageProps {
    itemsPerPage: number;
    setItemsPerPage: (value: number) => void;
    setCurrentPage: (value: number) => void;
}

function OrderByPage({ itemsPerPage, setItemsPerPage, setCurrentPage }: Readonly<OrderByPageProps>) {
    const handleItemsPerPageChange = (keys: Selection) => {
        if (keys === "all" || keys.size === 0) {
            return;
        }
        setItemsPerPage(Number.parseInt(String(Array.from(keys)[0])));
        setCurrentPage(1);
    };

    return (
        <Dropdown backdrop="blur">
            <DropdownTrigger>
                <Button
                    variant="flat"
                    className="h-11 rounded-full border border-default-200 bg-content1 px-4 text-sm
                    text-foreground-600 shadow-small"
                >
                    {itemsPerPage} per page
                </Button>
            </DropdownTrigger>
            <DropdownMenu
                aria-label="Items per page"
                selectedKeys={new Set([itemsPerPage.toString()])}
                selectionMode="single"
                onSelectionChange={(keys) => handleItemsPerPageChange(keys)}
            >
                <DropdownItem key="20">20 per page</DropdownItem>
                <DropdownItem key="50">50 per page</DropdownItem>
                <DropdownItem key="100">100 per page</DropdownItem>
            </DropdownMenu>
        </Dropdown>
    );
}

export default OrderByPage;
