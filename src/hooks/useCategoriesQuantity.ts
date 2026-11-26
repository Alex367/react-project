import { routes } from "@/config/routes";
import { useQuery } from "@tanstack/react-query";
import { getAllCategoriesQuantity } from "@/service/PublicService";
import { useLocation } from "react-router-dom";
import { useDateContext } from "@/context/useDateContext";

const ADMIN_PAGE = routes.employeeAdminItems();

export function useCategoriesQuantity() {
    const { startDate, endDate } = useDateContext();

    const location = useLocation();
    const mode = location.pathname === ADMIN_PAGE ? "ignoreDates" : "withDates";

    const {
        isPending,
        data: categoriesQuantity,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["categoryCounts", mode, startDate, endDate],
        queryFn: () => {
            if (mode === "ignoreDates") {
                return getAllCategoriesQuantity({});
            } else {
                return getAllCategoriesQuantity({ startDate: startDate ?? undefined, endDate: endDate ?? undefined });
            }
        },
    });

    return { isPending, categoriesQuantity, isError, error, isSuccess };
}
