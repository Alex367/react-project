import type * as api from "@/api/shared/schema";
import type { PriceSortOrder } from "@/components/strip/SortByPrice";
import SortByPrice from "@/components/strip/SortByPrice";
import { useRef, useState } from "react";
import Hero from "@/components/home/Hero";
import StripControls from "@/components/strip/StripControls";
import OrderByPage from "@/components/strip/OrderByPage";
import MainContent from "@/components/maincontent/MainContent";
import Layout from "@/components/layout/Layout";
import SupportChatWidget from "@/components/footer/SupportChatWidget";

const HomePage = () => {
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
        <Layout className="min-h-screen bg-background flex flex-col">
            <Hero
                setSelectedCategory={(c) => setSelectedCategory(c as api.ItemCategoryEnum | "")}
                setCurrentPage={resetPagination}
                itemsSectionRef={itemsSectionRef}
            />
            <div className="container mx-auto px-4 py-6 md:py-8" ref={itemsSectionRef}>
                <StripControls>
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
                <SupportChatWidget />
            </div>
        </Layout>
    );
};

export default HomePage;
