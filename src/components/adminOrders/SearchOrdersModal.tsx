import { type ReactNode, useRef, useState } from "react";
import { Spinner } from "@heroui/react";
import { MIN_SEARCH_ORDERS_LENGTH } from "@/util/GlobalVariables";
import { useSearchOrders } from "@/hooks/useSearchOrders";
import SearchResultOrders from "./SearchResultOrders";
import OrderSearchInput from "./OrderSearchInput";
import AppModal from "@/components/ui/AppModal";

const messageClass =
    "flex h-full items-center justify-center text-center text-sm font-medium text-foreground-500 sm:text-base";

function SearchOrdersModal({ onClose }: Readonly<{ onClose: () => void }>) {
    const [searchQuery, setSearchQuery] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    const { isPending, orders, isError, error } = useSearchOrders({ searchQuery });

    let searchContent: ReactNode;
    if (searchQuery?.trim()?.length < MIN_SEARCH_ORDERS_LENGTH) {
        searchContent = (
            <div className={messageClass}>Type at least {MIN_SEARCH_ORDERS_LENGTH} characters to search.</div>
        );
    } else if (isPending) {
        searchContent = (
            <div className="flex h-full items-center justify-center">
                <Spinner color="primary" size="md" label="Searching..." />
            </div>
        );
    } else if (isError) {
        searchContent = <div className={messageClass}>{error?.message || "Failed to fetch items."}</div>;
    } else if ((orders?.length ?? 0) === 0) {
        searchContent = <div className={messageClass}>No orders were found.</div>;
    } else {
        searchContent = (
            <div className="my-1 flex flex-col text-center">
                <p className="mb-3 text-sm font-medium text-foreground-400">All orders are listed below:</p>
                {(orders ?? []).map((item) => (
                    <SearchResultOrders key={item.orderNumber} item={item} />
                ))}
            </div>
        );
    }

    return (
        <AppModal isOpen onClose={onClose} size="2xl" title="Search Orders">
            <OrderSearchInput
                inputRef={inputRef}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchPlaceholder="Enter order number..."
            />

            <div className="mt-4 h-80 overflow-y-auto">{searchContent}</div>
        </AppModal>
    );
}

export default SearchOrdersModal;
