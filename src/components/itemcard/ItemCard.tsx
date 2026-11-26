import { routes } from "@/config/routes";
import { Card, CardBody } from "@heroui/react";
import ItemCardPrice from "./ItemCardPrice";
import ItemCardImage from "./ItemCardImage";
import { useLocation, useNavigate } from "react-router-dom";
import { useDateContext } from "@/context/useDateContext";
import type * as api from "@/api/shared/schema";

const TIMEOUT = 150;

const ADMIN_PAGE = routes.employeeAdminItems();

function ItemCard({ item }: Readonly<{ item: api.ItemResponseDto }>) {
    const navigate = useNavigate();

    const location = useLocation();
    const adminMode = location.pathname === ADMIN_PAGE;

    const { startDate, endDate, datesSelected } = useDateContext();

    // Timeout to keep animation
    const handlePress = () => {
        setTimeout(() => {
            if (adminMode) {
                navigate(routes.employeeAdminItemDetail({ name: item.name }));
            } else {
                navigate(routes.itemDetail({ name: item.name }));
            }
        }, TIMEOUT);
    };

    const availabilityMode = Boolean(datesSelected && startDate && endDate);

    return (
        <Card
            className="w-full rounded-large border border-divider bg-content1 shadow-small transition-all
            hover:-translate-y-0.5 hover:shadow-medium"
            isPressable
            onPress={handlePress}
            role="button"
            aria-label={`View details for ${item.name}`}
            tabIndex={0}
        >
            <ItemCardImage name={item.name} files={item.files} />

            <CardBody className="flex flex-col items-start gap-1.5 p-3 sm:gap-2 sm:p-4">
                <h4 className="w-full text-left text-sm font-semibold tracking-tight sm:text-base">{item.name}</h4>
                <p className="line-clamp-2 w-full text-left text-xs text-foreground-500 sm:text-sm">
                    {item.description || `${item.name} equipment`}
                </p>
                <div className="mt-1 flex w-full flex-wrap items-center justify-between gap-1">
                    <ItemCardPrice pricing={item.pricings} />
                    {availabilityMode && !adminMode && (
                        <p className="text-xs font-medium text-success-700">Available: {item?.instances?.length}</p>
                    )}
                </div>
            </CardBody>
        </Card>
    );
}

export default ItemCard;
