import { Pagination } from "@heroui/react";
import AppButton from "@/components/ui/Button";
import ItemCardMapper from "../itemcard/ItemCardMapper";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { useEffect } from "react";
import { MdOutlineKeyboardArrowUp } from "react-icons/md";
import type * as api from "@/api/shared/schema";

interface ProductsProps {
    items: api.ItemResponseDto[];
    totalPages: number;
    currentPage: number;
    size: number;
    setCurrentPage: Dispatch<SetStateAction<number>>;
    handlePageChange: (page: number) => void;
    onLoadMore: () => void;
    isLoadingMore: boolean;
    topRef: RefObject<HTMLDivElement | null>;
}

function Products({
    items,
    totalPages,
    currentPage,
    size,
    setCurrentPage,
    handlePageChange,
    onLoadMore,
    isLoadingMore,
    topRef,
}: Readonly<ProductsProps>) {
    useEffect(() => {
        // no items on page > 1
        if (items.length === 0 && currentPage > 1) {
            setCurrentPage(1);
        }
    }, [items, size, setCurrentPage, currentPage]);

    const hasMorePages = currentPage < totalPages;

    return (
        <div className="w-full lg:flex-1">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5 xl:grid-cols-3">
                <ItemCardMapper items={items} />
            </div>

            {totalPages > 1 && (
                <div className="flex flex-col mt-10 md:mt-0">
                    <div className="order-2 flex flex-col gap-10 justify-between items-center mt-12 mb-8 md:flex-row md:gap-0 md:order-1">
                        <div className="order-2 md:order-1">
                            <AppButton
                                variant="ghost"
                                onPress={() => topRef.current?.scrollIntoView({ behavior: "smooth" })}
                                startContent={<MdOutlineKeyboardArrowUp size={18} />}
                            >
                                Top
                            </AppButton>
                        </div>
                        <div className="order-1 z-0 md:order-2">
                            <Pagination
                                total={totalPages}
                                initialPage={currentPage}
                                page={currentPage}
                                onChange={handlePageChange}
                                showControls
                                showShadow
                                color="primary"
                                size="md"
                                siblings={1}
                                boundaries={0}
                            />
                        </div>
                    </div>

                    {hasMorePages && (
                        <div className="order-1 flex justify-center md:order-2">
                            <AppButton
                                variant="secondary"
                                onPress={onLoadMore}
                                isLoading={isLoadingMore}
                                isDisabled={isLoadingMore}
                            >
                                {isLoadingMore ? "Loading..." : "Load more..."}
                            </AppButton>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Products;
