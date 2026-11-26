import { type ReactNode, useRef, useState } from "react";
import SearchInputContainer from "@/components/searchbar/SearchInputContainer";
import SearchResultsContainer from "@/components/searchbar/SearchResultsContainer";
import { useSearch } from "@/hooks/useSearch";
import { Spinner } from "@heroui/react";
import { MIN_SEARCH_LENGTH } from "@/util/GlobalVariables";
import AppModal from "@/components/ui/AppModal";

function SearchModal({ onClose }: Readonly<{ onClose: () => void }>) {
    const [searchQuery, setSearchQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const { isPending, products, isError, error } = useSearch({ searchQuery });

    let searchContent: ReactNode;
    if (searchQuery?.trim()?.length < MIN_SEARCH_LENGTH) {
        searchContent = (
            <div className="flex h-full items-center justify-center">
                Type at least {MIN_SEARCH_LENGTH} characters to search.
            </div>
        );
    } else if (isPending) {
        searchContent = (
            <div className="flex h-full items-center justify-center">
                <Spinner color="primary" size="md" label="Searching..." />
            </div>
        );
    } else if (isError) {
        searchContent = (
            <div className="flex h-full items-center justify-center">{error?.message || "Failed to fetch items."}</div>
        );
    } else {
        searchContent = <SearchResultsContainer searchResults={products} onClose={onClose} />;
    }

    return (
        <AppModal isOpen onClose={onClose} size="2xl" title="Search Items" classNames={{ base: "max-sm:h-full" }}>
            <SearchInputContainer
                inputRef={inputRef}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchPlaceholder="Enter item name..."
            />

            <div className="mt-4 h-80 overflow-y-auto max-sm:h-auto max-sm:min-h-0 max-sm:grow">
                <div className="text-center text-sm font-medium text-foreground-500 sm:text-base">{searchContent}</div>
            </div>
        </AppModal>
    );
}

export default SearchModal;
