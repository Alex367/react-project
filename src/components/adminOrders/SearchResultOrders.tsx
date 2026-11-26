import { routes } from "@/config/routes";
import type * as api from "@/api/shared/schema";
import { useNavigate } from "react-router-dom";

function SearchResultOrders({ item }: Readonly<{ item: api.OrderSearchResponseDto }>) {
    const navigate = useNavigate();

    const handleItemClick = (item: api.OrderSearchResponseDto) => {
        navigate(routes.employeeAdminOrderDetail({ orderNumber: item.orderNumber ?? "" }));
    };

    return (
        <button
            type="button"
            className="flex w-full border-b border-divider last:border-b-0 my-1 hover:bg-content2 hover:shadow-small transition-all duration-200 cursor-pointer items-center px-8 py-2 gap-4"
            onClick={() => handleItemClick(item)}
        >
            <div className="flex-1 flex justify-around items-center gap-4">
                <p className="flex-1 min-w-0 px-2 font-normal truncate text-left">{item.orderNumber}</p>
            </div>

            <p className="text-sm text-foreground-500 font-medium ml-auto hover:text-foreground-600 whitespace-nowrap">
                Click to open
            </p>
        </button>
    );
}

export default SearchResultOrders;
