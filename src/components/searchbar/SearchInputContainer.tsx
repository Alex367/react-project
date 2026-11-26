import type { RefObject } from "react";
import { IoCloseOutline } from "react-icons/io5";
import { Input } from "@heroui/react";
import Button from "@/components/ui/Button";
import { PiMagnifyingGlassBold } from "react-icons/pi";

function SearchInputContainer({
    inputRef,
    searchQuery,
    setSearchQuery,
    searchPlaceholder,
}: Readonly<{
    inputRef: RefObject<HTMLInputElement | null>;
    searchQuery: string;
    setSearchQuery: (value: string) => void;
    searchPlaceholder?: string;
}>) {
    const handleClearSearch = () => {
        setSearchQuery("");
        inputRef.current?.focus();
    };

    return (
        <Input
            ref={inputRef}
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="lg"
            autoFocus
            startContent={<PiMagnifyingGlassBold className="h-5 w-5 text-foreground-400" />}
            endContent={
                searchQuery && (
                    <Button isIconOnly variant="ghost" size="sm" onPress={handleClearSearch} aria-label="Clear search">
                        <IoCloseOutline className="h-6 w-6" />
                    </Button>
                )
            }
            classNames={{
                input: "input-field",
                inputWrapper: "input-field-wrapper !h-12",
            }}
        />
    );
}

export default SearchInputContainer;
