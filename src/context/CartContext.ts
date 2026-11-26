import { createContext } from "react";
import type * as api from "@/api/shared/schema";

export interface GeoLocation {
    lat: number;
    lng: number;
}

/** An item as held in the cart: the API shape plus the per-unit costs checkout attaches. */
export interface CartItem {
    name: api.ItemName;
    description: api.ItemDescription;
    category: api.ItemCategoryEnum | "";
    pricings: api.ItemPricingResponseDto[];
    files: string[];
    instances: api.ItemInstanceResponseDto[];
    unitRentalCost?: api.Price | null;
    unitSecurityDeposit?: api.Price | null;
}

/** One cart line: an item plus the specific instances reserved for it. */
export interface CartEntry {
    item: CartItem;
    serialNumbers: api.ItemInstanceSerialNumber[];
}

export interface CartState {
    cartEntries: CartEntry[];
    selectedLocation: GeoLocation | null;
    isLocationSelected: boolean;
    priorityDelivery: boolean;
    deliveryTime: string;
}

export interface CartContextValue extends CartState {
    addToCart: (itemToAdd: CartItem) => void;
    removeFromCart: (serialNumber: string) => void;
    updateQuantity: (itemToUpdate: string, newItemQuantity: number) => void;
    clearCart: () => void;
    isInCart: (serialNumber: string) => boolean;
    getItemQuantity: (itemName: string) => number;
    getCartItem: (itemName: string) => CartEntry | undefined;
    getAllSerialNumbers: () => string[];
    itemCount: number;
    setDeliveryLocation: (location: GeoLocation | null, isSelected?: boolean) => void;
    setPriorityDelivery: (enabled: boolean, time?: string) => void;
    setDeliveryTime: (time: string) => void;
    clearDeliveryInfo: () => void;
    setCartEntries: (entries: CartEntry[]) => void;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);
