import type { RefObject } from "react";
import React from "react";
import { IoCloseOutline } from "react-icons/io5";
import { Input } from "@heroui/react";
import Button from "@/components/ui/Button";
import { PiMagnifyingGlassBold } from "react-icons/pi";

const PREFIX = "ORD-";

function OrderSearchInput({
    inputRef,
    searchQuery,
    setSearchQuery,
    searchPlaceholder,
}: Readonly<{
    inputRef: RefObject<HTMLInputElement | null>;
    searchQuery: string;
    setSearchQuery: (v: string) => void;
    searchPlaceholder?: string;
}>) {
    const normalizeValue = (value: string) => {
        if (!value) return "";
        const withoutPrefix = value.replace(/^ord-/i, "");
        return PREFIX + withoutPrefix;
    };

    const handleFocus = () => {
        if (!searchQuery) {
            setSearchQuery(PREFIX);

            requestAnimationFrame(() => {
                const input = inputRef.current;
                if (input) {
                    input.setSelectionRange(PREFIX.length, PREFIX.length);
                }
            });
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchQuery(normalizeValue(e.target.value));
    };

    const handleClearSearch = () => {
        setSearchQuery("ORD-");
        inputRef.current?.focus();
    };

    return (
        <div className="w-full">
            <Input
                ref={inputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onFocus={handleFocus}
                onChange={handleChange}
                size="lg"
                startContent={<PiMagnifyingGlassBold className="h-5 w-5 text-foreground-400" />}
                endContent={
                    searchQuery && (
                        <Button
                            isIconOnly
                            variant="ghost"
                            size="sm"
                            onPress={handleClearSearch}
                            aria-label="Clear search"
                        >
                            <IoCloseOutline className="h-6 w-6" />
                        </Button>
                    )
                }
                className="w-full"
            />
        </div>
    );
}

export default OrderSearchInput;
