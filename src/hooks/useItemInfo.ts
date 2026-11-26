import { routePatterns } from "@/config/routes";
import { useQuery } from "@tanstack/react-query";
import { useDateContext } from "@/context/useDateContext";
import { getItemInfo, getItemInfoAvailable } from "@/service/PublicService";
import { useMatch } from "react-router-dom";

export function useItemInfo({ itemName = "" }: { itemName?: string } = {}) {
    const { startDate, endDate, datesSelected } = useDateContext();

    const isValidRange = Boolean(startDate && endDate && datesSelected);

    // useMatch compares against the route pattern instead of substring-matching the path.
    const isEmployee = Boolean(useMatch(routePatterns.employeeAdminItemDetail));
    const mode = isValidRange && !isEmployee ? "available" : "all";

    const {
        isPending,
        data: itemInfo,
        isError,
        error,
        isSuccess,
    } = useQuery({
        queryKey: ["itemInfo", itemName, mode, startDate, endDate],
        queryFn: () => {
            // startDate/endDate are non-null whenever mode is "available"; the check narrows them for TS.
            if (mode === "available" && startDate && endDate) {
                return getItemInfoAvailable({ itemName, startDate, endDate });
            } else {
                return getItemInfo({ itemName });
            }
        },
    });

    return { isPending, itemInfo, isError, error, isSuccess };
}
