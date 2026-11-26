import type { ItemResponseDto, OrderItemRequestDto, RentalCostCalculationResponseDto } from "@/api/shared/schema";
import type { CartItem } from "@/context/CartContext";

interface CartEntry {
    item?: { name?: string | null } | null;
    serialNumbers?: string[] | null;
}

export function buildPreReserveItems(entries: CartEntry[]): OrderItemRequestDto[] {
    return entries.map((entry) => ({
        itemName: entry.item?.name ?? "",
        instancesSerialNumbers: entry.serialNumbers ?? [],
    }));
}

/** Narrows an API item to the cart shape: the cart needs the arrays the API leaves nullable. */
export function toCartItem(itemData: ItemResponseDto): CartItem {
    return {
        name: itemData.name,
        description: itemData.description,
        category: itemData.category,
        pricings: itemData.pricings ?? [],
        files: itemData.files,
        instances: itemData.instances ?? [],
    };
}

/** Same, plus the per-unit costs taken from a rental cost calculation. */
export function transformItemCartObject(
    itemData: ItemResponseDto,
    costResponseData: RentalCostCalculationResponseDto,
): CartItem {
    const rentalMatch = costResponseData.rentalCost.items.find((x) => x.itemName === itemData.name);

    const depositMatch = costResponseData.securityDeposit.items.find((x) => x.itemName === itemData.name);

    return {
        ...toCartItem(itemData),
        unitRentalCost: rentalMatch?.unitRentalCost ?? null,
        unitSecurityDeposit: depositMatch?.unitSecurityDeposit ?? null,
    };
}

export function formatTimeLeft(ms: number): string {
    if (ms <= 0) return "00:00:00";
    const totalSeconds = Math.floor(ms / 1000);
    const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
    const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
}
