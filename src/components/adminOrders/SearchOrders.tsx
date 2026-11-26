import Button from "@/components/ui/Button";
import { useState } from "react";
import { PiMagnifyingGlassBold } from "react-icons/pi";
import SearchOrdersModal from "./SearchOrdersModal";

function SearchOrders() {
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

    return (
        <div>
            <Button
                isIconOnly
                variant="secondary"
                aria-label="Search"
                onPress={() => setIsSearchModalOpen((prev) => !prev)}
                className="hover:border-default-400"
            >
                <PiMagnifyingGlassBold className="w-5 h-5" />
            </Button>
            {isSearchModalOpen && <SearchOrdersModal onClose={() => setIsSearchModalOpen((prev) => !prev)} />}
        </div>
    );
}

export default SearchOrders;
