import Categories from "./Categories";
import Products from "./Products";
import CategoryList from "@/components/category/CategoryList";
import { useProducts } from "@/hooks/useProducts";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { useEffect } from "react";
import { enqueueSnackbar } from "notistack";
import Skeleton from "@/components/ui/Skeleton";
import type * as api from "@/api/shared/schema";
import type { PriceSortOrder } from "../strip/SortByPrice";

function toPriceSort(sortOrder: PriceSortOrder | "" | undefined) {
    if (sortOrder === "none") return undefined;
    if (sortOrder === "low_to_high") return "ASC";
    return "DESC";
}

interface MainContentProps {
    selectedCategory: api.ItemCategoryEnum | "";
    sortOrder?: PriceSortOrder | "";
    page: number;
    setSelectedCategory: Dispatch<SetStateAction<api.ItemCategoryEnum | "">>;
    setCurrentPage: Dispatch<SetStateAction<number>>;
    size: number;
    topRef: RefObject<HTMLDivElement | null>;
    extraItems: api.ItemResponseDto[];
    setExtraItems: Dispatch<SetStateAction<api.ItemResponseDto[]>>;
    isLoadingMore: boolean;
    setIsLoadingMore: Dispatch<SetStateAction<boolean>>;
}

function MainContent({
    selectedCategory,
    sortOrder,
    page,
    setSelectedCategory,
    setCurrentPage,
    size,
    topRef,
    extraItems,
    setExtraItems,
    isLoadingMore,
    setIsLoadingMore,
}: Readonly<MainContentProps>) {
    const { isPending, products, isError, error, fetchProductsPage } = useProducts({
        category: selectedCategory,
        page,
        size,
        priceSort: toPriceSort(sortOrder),
    });

    useEffect(() => {
        if (isError) {
            enqueueSnackbar(error?.message || "Failed to fetch items.", {
                variant: "error",
            });
        }
    }, [isPending, products, isError, error]);

    const handleCategoryClick = (category: string) => {
        setExtraItems([]);
        setSelectedCategory((prevCategory) => (prevCategory === category ? "" : (category as api.ItemCategoryEnum)));
        setCurrentPage(1);
    };

    const handlePageChange = (nextPage: number) => {
        setExtraItems([]);
        setCurrentPage(nextPage);
        topRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleLoadMore = async () => {
        setIsLoadingMore(true);
        try {
            await fetchProductsPage(page + 1);
        } finally {
            setIsLoadingMore(false);
        }
        setExtraItems((prev) => [...prev, ...(products.items ?? [])]);
        setCurrentPage((prev) => prev + 1);
    };

    const items = [...extraItems, ...(products.items ?? [])];
    const showFullSpinner = isPending && !isLoadingMore && items.length === 0;

    return (
        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-8" ref={topRef}>
            <Categories>
                <CategoryList selectedCategory={selectedCategory} onCategoryClick={handleCategoryClick} />
            </Categories>
            {showFullSpinner ? (
                <output
                    aria-label="Loading items"
                    className="grid w-full grid-cols-2 gap-3 sm:gap-4 lg:flex-1 xl:grid-cols-3"
                >
                    {["a", "b", "c", "d", "e", "f"].map((key) => (
                        <div key={key} className="rounded-large border border-divider bg-content1 p-3 shadow-small">
                            <Skeleton className="aspect-[4/3] w-full rounded-medium" />
                            <Skeleton className="mt-3 h-4 w-3/4" />
                            <Skeleton className="mt-2 h-3 w-1/2" />
                        </div>
                    ))}
                </output>
            ) : (
                <Products
                    items={items}
                    totalPages={products.totalPages}
                    currentPage={page}
                    size={size}
                    setCurrentPage={setCurrentPage}
                    handlePageChange={handlePageChange}
                    onLoadMore={handleLoadMore}
                    isLoadingMore={isLoadingMore}
                    topRef={topRef}
                />
            )}
        </div>
    );
}

export default MainContent;
