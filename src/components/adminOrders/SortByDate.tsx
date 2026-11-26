import type * as api from "@/api/shared/schema";
import type { Selection } from "@heroui/react";
import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { TbArrowsSort } from "react-icons/tb";

// Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
// own Button by reference, and a wrapper silently loses the onPress contract.

// The backend orders lanes by the rental's start date, not by when the order was created.
const SORT_OPTIONS: Record<api.SortDirectionEnum, { short: string; full: string }> = {
    DESC: { short: "Start ↓", full: "Latest start first" },
    ASC: { short: "Start ↑", full: "Earliest start first" },
};

function SortByDate({
    sortOrder,
    setSortOrder,
}: Readonly<{
    sortOrder: api.SortDirectionEnum;
    setSortOrder: (v: api.SortDirectionEnum) => void;
}>) {
    const handleItemsOrder = (keys: Selection) => {
        if (keys === "all" || keys.size === 0) return;
        setSortOrder(String(Array.from(keys as Set<string>)[0]) as api.SortDirectionEnum);
    };

    return (
        <Dropdown>
            <DropdownTrigger>
                <Button
                    variant="flat"
                    size="sm"
                    aria-label={`Sort by start date: ${SORT_OPTIONS[sortOrder].full}`}
                    className="h-11 min-w-0 gap-1.5 rounded-medium border border-divider bg-content1 px-2.5 text-xs shadow-small transition-all hover:shadow-medium"
                >
                    <TbArrowsSort className="h-3 w-3 text-foreground-500" />
                    <span className="font-semibold text-foreground">{SORT_OPTIONS[sortOrder].short}</span>
                </Button>
            </DropdownTrigger>
            <DropdownMenu
                aria-label="Sort by start date"
                selectedKeys={sortOrder ? new Set([sortOrder]) : new Set([])}
                selectionMode="single"
                disallowEmptySelection={false}
                onSelectionChange={(keys: Selection) => handleItemsOrder(keys)}
                className="min-w-[100px]"
            >
                <DropdownItem key="DESC">{SORT_OPTIONS.DESC.full}</DropdownItem>
                <DropdownItem key="ASC">{SORT_OPTIONS.ASC.full}</DropdownItem>
            </DropdownMenu>
        </Dropdown>
    );
}

export default SortByDate;
