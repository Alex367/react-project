import type { Selection } from "@heroui/react";
import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";

// Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
// own Button by reference, and a wrapper silently loses the onPress contract.

export type PriceSortOrder = "none" | "low_to_high" | "high_to_low";

interface SortByPriceProps {
    sortOrder: PriceSortOrder | "";
    setSortOrder: (value: PriceSortOrder) => void;
    setCurrentPage: (value: number) => void;
}

function SortByPrice({ sortOrder, setSortOrder, setCurrentPage }: Readonly<SortByPriceProps>) {
    const getSortOrderLabel = (order: string) => {
        switch (order) {
            case "low_to_high":
                return "Price: Low to High";
            case "high_to_low":
                return "Price: High to Low";
            default:
                return "Sort By";
        }
    };

    const handleItemsOrder = (keys: Selection) => {
        if (keys === "all" || keys.size === 0) {
            return;
        }
        setSortOrder(String(Array.from(keys)[0]) as PriceSortOrder);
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
                    {getSortOrderLabel(sortOrder)}
                </Button>
            </DropdownTrigger>
            <DropdownMenu
                aria-label="Sort items by price"
                selectedKeys={sortOrder ? new Set([sortOrder]) : new Set([])}
                selectionMode="single"
                disallowEmptySelection={false}
                onSelectionChange={(keys) => handleItemsOrder(keys)}
            >
                <DropdownItem key="none">Default</DropdownItem>
                <DropdownItem key="low_to_high">Price: Low to High</DropdownItem>
                <DropdownItem key="high_to_low">Price: High to Low</DropdownItem>
            </DropdownMenu>
        </Dropdown>
    );
}

export default SortByPrice;
