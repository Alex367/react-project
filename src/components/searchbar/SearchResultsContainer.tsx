import type * as api from "@/api/shared/schema";
import SearchResultItem, { type NamedSearchResult } from "./SearchResultItem";

function SearchResultsContainer({
    searchResults,
    onClose,
}: Readonly<{
    searchResults?: api.ItemSearchResponseDto[] | null;
    onClose?: () => void;
}>) {
    // A result without a name cannot be opened, so it is not rendered.
    const items = (searchResults ?? []).filter((item): item is NamedSearchResult => !!item.name);

    return (
        <div className="flex flex-col text-center my-1">
            {items.length === 0 ? (
                <p className="mb-4 font-medium text-foreground-500">No items were found.</p>
            ) : (
                <>
                    <p className="mb-3 text-sm font-medium text-foreground-400">All items are listed below:</p>
                    {items.map((item) => (
                        <SearchResultItem key={item.name} item={item} onClose={onClose} />
                    ))}
                </>
            )}
        </div>
    );
}

export default SearchResultsContainer;
