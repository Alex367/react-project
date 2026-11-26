import type * as api from "@/api/shared/schema";
import type { PriceSortOrder } from "@/components/strip/SortByPrice";
import SortByPrice from "@/components/strip/SortByPrice";
import { useRef, useState } from "react";
import StripControls from "@/components/strip/StripControls";
import AddItemButton from "@/components/itemsManagement/AddItemButton";
import OrderByPage from "@/components/strip/OrderByPage";
import MainContent from "@/components/maincontent/MainContent";
import BackLink from "@/components/backbutton/BackLink";
import { routes } from "@/config/routes";

const AdminItemsPage = () => {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(20);

    const [sortOrder, setSortOrder] = useState<PriceSortOrder>("none");
    const [selectedCategory, setSelectedCategory] = useState<api.ItemCategoryEnum | "">("");
    const itemsSectionRef = useRef(null);

    const [extraItems, setExtraItems] = useState<api.ItemResponseDto[]>([]);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    const resetPagination = (nextPage = 1) => {
        setExtraItems([]);
        setCurrentPage(nextPage);
    };

    return (
        <div className="container mx-auto flex-grow px-4 py-6 md:py-8" ref={itemsSectionRef}>
            <div className="mb-6 flex items-center gap-3">
                <BackLink to={routes.employeeAdminDashboard()} label="Dashboard" />
                <h1 className="text-2xl font-semibold tracking-tight">Items Management</h1>
            </div>
            <StripControls>
                <AddItemButton>Add New Item</AddItemButton>
                <OrderByPage
                    itemsPerPage={itemsPerPage}
                    setItemsPerPage={setItemsPerPage}
                    setCurrentPage={resetPagination}
                />
                <SortByPrice sortOrder={sortOrder} setSortOrder={setSortOrder} setCurrentPage={resetPagination} />
            </StripControls>
            <MainContent
                selectedCategory={selectedCategory}
                sortOrder={sortOrder}
                page={currentPage}
                setSelectedCategory={setSelectedCategory}
                setCurrentPage={setCurrentPage}
                size={itemsPerPage}
                topRef={itemsSectionRef}
                extraItems={extraItems}
                setExtraItems={setExtraItems}
                isLoadingMore={isLoadingMore}
                setIsLoadingMore={setIsLoadingMore}
            />
        </div>
    );
};

export default AdminItemsPage;
