import type { ReactNode } from "react";
import type * as api from "@/api/shared/schema";
import type { CartItem } from "@/context/CartContext";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CartProvider } from "@/context/CartContextProvider";
import { useCartContext } from "@/context/useCartContext";

function instance(serialNumber: string): api.ItemInstanceResponseDto {
    return { serialNumber, enabled: true, unavailablePeriods: [] };
}

function item(name: string, serialNumbers: string[]): CartItem {
    return {
        name,
        description: `${name} description`,
        category: "WORKSPACE",
        pricings: [],
        files: [],
        instances: serialNumbers.map(instance),
        unitRentalCost: "100",
        unitSecurityDeposit: "50",
    };
}

function mount() {
    const wrapper = ({ children }: { children: ReactNode }) => <CartProvider>{children}</CartProvider>;
    return renderHook(() => useCartContext(), { wrapper });
}

function readStoredCart() {
    return JSON.parse(localStorage.getItem("cart") ?? "null");
}

beforeEach(() => {
    localStorage.clear();
});

afterEach(() => {
    vi.restoreAllMocks();
});

describe("CartProvider — restoring from localStorage", () => {
    it("starts empty when nothing is stored", () => {
        const { result } = mount();

        expect(result.current.cartEntries).toEqual([]);
        expect(result.current.itemCount).toBe(0);
        expect(result.current.selectedLocation).toBeNull();
        expect(result.current.isLocationSelected).toBe(false);
        expect(result.current.priorityDelivery).toBe(false);
        expect(result.current.deliveryTime).toBe("");
    });

    it("fills in fields the stored entry omitted", () => {
        localStorage.setItem(
            "cart",
            JSON.stringify({ cartEntries: [{ item: { name: "drill" }, serialNumbers: ["SN-1"] }] }),
        );

        const { result } = mount();

        const [entry] = result.current.cartEntries;
        expect(entry.item.pricings).toEqual([]);
        expect(entry.item.files).toEqual([]);
        expect(entry.item.description).toBe("");
        expect(entry.item.category).toBe("");
        expect(entry.serialNumbers).toEqual(["SN-1"]);
    });

    it("keeps the current shape as is", () => {
        localStorage.setItem(
            "cart",
            JSON.stringify({ cartEntries: [{ item: item("drill", ["SN-1"]), serialNumbers: ["SN-1"] }] }),
        );

        const { result } = mount();

        expect(result.current.cartEntries[0].item.name).toBe("drill");
        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-1"]);
    });

    it("recovers from corrupt JSON and drops the stored cart", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        localStorage.setItem("cart", "{not json");

        const { result } = mount();

        expect(result.current.cartEntries).toEqual([]);
        expect(console.error).toHaveBeenCalled();
    });

    it("does not crash when the stored cart has no entries at all", () => {
        localStorage.setItem("cart", JSON.stringify({ priorityDelivery: true }));

        const { result } = mount();

        expect(result.current.cartEntries).toEqual([]);
        expect(result.current.itemCount).toBe(0);
    });
});

describe("useCartContext", () => {
    it("refuses to run outside a CartProvider", () => {
        // React logs render errors even when they are expected; keep the output clean.
        vi.spyOn(console, "error").mockImplementation(() => {});

        expect(() => renderHook(() => useCartContext())).toThrow("useCart must be used within a CartProvider");
    });
});

describe("CartProvider — delivery fields", () => {
    it("turns the empty string the save format uses back into a null location", () => {
        localStorage.setItem("cart", JSON.stringify({ cartEntries: [], selectedLocation: "", isLocationSelected: "" }));

        const { result } = mount();

        expect(result.current.selectedLocation).toBeNull();
        expect(result.current.isLocationSelected).toBe(false);
    });

    it("restores deliveryTime only while priority delivery is on", () => {
        localStorage.setItem(
            "cart",
            JSON.stringify({ cartEntries: [], priorityDelivery: true, deliveryTime: "10:00" }),
        );

        const { result } = mount();

        expect(result.current.priorityDelivery).toBe(true);
        expect(result.current.deliveryTime).toBe("10:00");
    });

    it("clears deliveryTime when priority delivery is off", () => {
        localStorage.setItem(
            "cart",
            JSON.stringify({ cartEntries: [], priorityDelivery: false, deliveryTime: "10:00" }),
        );

        const { result } = mount();

        expect(result.current.deliveryTime).toBe("");
    });

    it("updates the delivery time on its own", () => {
        const { result } = mount();

        act(() => result.current.setPriorityDelivery(true, "10:00"));
        act(() => result.current.setDeliveryTime("12:30"));

        expect(result.current.deliveryTime).toBe("12:30");
    });

    it("clears location and priority together", () => {
        const { result } = mount();

        act(() => {
            result.current.setDeliveryLocation({ lat: 1, lng: 2 });
            result.current.setPriorityDelivery(true, "10:00");
        });
        expect(result.current.isLocationSelected).toBe(true);
        expect(result.current.deliveryTime).toBe("10:00");

        act(() => result.current.clearDeliveryInfo());

        expect(result.current.selectedLocation).toBeNull();
        expect(result.current.isLocationSelected).toBe(false);
        expect(result.current.priorityDelivery).toBe(false);
        expect(result.current.deliveryTime).toBe("");
    });
});

describe("CartProvider — mutations", () => {
    it("adds the first free instance of a new item", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1", "SN-2"])));

        expect(result.current.cartEntries).toHaveLength(1);
        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-1"]);
        expect(result.current.itemCount).toBe(1);
        expect(result.current.isInCart("SN-1")).toBe(true);
        expect(result.current.isInCart("SN-2")).toBe(false);
    });

    it("appends the next free instance instead of duplicating the entry", () => {
        const { result } = mount();
        const drill = item("drill", ["SN-1", "SN-2"]);

        act(() => result.current.addToCart(drill));
        act(() => result.current.addToCart(drill));

        expect(result.current.cartEntries).toHaveLength(1);
        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-1", "SN-2"]);
        expect(result.current.getItemQuantity("drill")).toBe(2);
    });

    it("keeps separate entries per item name", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1"])));
        act(() => result.current.addToCart(item("saw", ["SN-9"])));

        expect(result.current.cartEntries.map((entry) => entry.item.name)).toEqual(["drill", "saw"]);
        expect(result.current.getAllSerialNumbers()).toEqual(["SN-1", "SN-9"]);
        expect(result.current.itemCount).toBe(2);
    });

    it("copies the item so later mutations of the source do not leak into the cart", () => {
        const { result } = mount();
        const drill = item("drill", ["SN-1"]);

        act(() => result.current.addToCart(drill));
        drill.instances.push(instance("SN-99"));

        expect(result.current.cartEntries[0].item.instances).toHaveLength(1);
    });

    it("removes one instance and keeps the entry while others remain", () => {
        const { result } = mount();
        const drill = item("drill", ["SN-1", "SN-2"]);

        act(() => result.current.addToCart(drill));
        act(() => result.current.addToCart(drill));
        act(() => result.current.removeFromCart("SN-1"));

        expect(result.current.cartEntries).toHaveLength(1);
        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-2"]);
    });

    it("drops the entry once its last instance is removed", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1"])));
        act(() => result.current.removeFromCart("SN-1"));

        expect(result.current.cartEntries).toEqual([]);
        expect(result.current.itemCount).toBe(0);
    });

    it("ignores removal of a serial number that is not in the cart", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1"])));
        act(() => result.current.removeFromCart("SN-404"));

        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-1"]);
    });

    it("grows the quantity up to the number of free instances", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1", "SN-2"])));
        act(() => result.current.updateQuantity("drill", 2));

        expect(result.current.getItemQuantity("drill")).toBe(2);

        // No third instance exists, so the request is a no-op.
        act(() => result.current.updateQuantity("drill", 3));

        expect(result.current.getItemQuantity("drill")).toBe(2);
    });

    it("shrinks the quantity from the end", () => {
        const { result } = mount();
        const drill = item("drill", ["SN-1", "SN-2"]);

        act(() => result.current.addToCart(drill));
        act(() => result.current.addToCart(drill));
        act(() => result.current.updateQuantity("drill", 1));

        expect(result.current.cartEntries[0].serialNumbers).toEqual(["SN-1"]);
    });

    it("leaves other items untouched when one quantity changes", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1", "SN-2"])));
        act(() => result.current.addToCart(item("saw", ["SN-9"])));
        act(() => result.current.updateQuantity("drill", 2));

        expect(result.current.getItemQuantity("drill")).toBe(2);
        expect(result.current.getCartItem("saw")?.serialNumbers).toEqual(["SN-9"]);
    });

    it("treats an update to the current quantity as a no-op", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1", "SN-2"])));
        const before = result.current.cartEntries[0];

        act(() => result.current.updateQuantity("drill", 1));

        expect(result.current.cartEntries[0].serialNumbers).toEqual(before.serialNumbers);
    });

    it("clears the cart along with the delivery info", () => {
        const { result } = mount();

        act(() => {
            result.current.addToCart(item("drill", ["SN-1"]));
            result.current.setDeliveryLocation({ lat: 1, lng: 2 });
        });
        act(() => result.current.clearCart());

        expect(result.current.cartEntries).toEqual([]);
        expect(result.current.selectedLocation).toBeNull();
    });

    it("replaces all entries via setCartEntries", () => {
        const { result } = mount();

        act(() => result.current.setCartEntries([{ item: item("saw", ["SN-9"]), serialNumbers: ["SN-9"] }]));

        expect(result.current.getCartItem("saw")?.serialNumbers).toEqual(["SN-9"]);
        expect(result.current.getCartItem("drill")).toBeUndefined();
    });
});

describe("CartProvider — persistence", () => {
    it("writes the current shape back to localStorage", () => {
        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1"])));

        const stored = readStoredCart();
        expect(stored.cartEntries).toHaveLength(1);
        expect(stored.cartEntries[0].item.name).toBe("drill");
        expect(stored.cartEntries[0].serialNumbers).toEqual(["SN-1"]);
    });

    it("persists every pricing field of the entry", () => {
        const { result } = mount();
        const drill = item("drill", ["SN-1"]);
        const pricing = {
            currency: "IDR" as const,
            pricePerWeek: "150000",
            pricePerMonth: "500000",
            pricePerTwoMonths: "900000",
            pricePerThreeMonths: "1200000",
        };
        drill.pricings = [pricing];

        act(() => result.current.addToCart(drill));

        expect(readStoredCart().cartEntries[0].item.pricings).toEqual([pricing]);
    });

    it("round-trips through localStorage without changing the cart", () => {
        const first = mount();

        act(() => first.result.current.addToCart(item("drill", ["SN-1", "SN-2"])));
        act(() => first.result.current.addToCart(item("drill", ["SN-1", "SN-2"])));
        first.unmount();

        const second = mount();

        expect(second.result.current.cartEntries[0].serialNumbers).toEqual(["SN-1", "SN-2"]);
        expect(second.result.current.itemCount).toBe(2);
    });

    it("survives a localStorage write failure", () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("quota exceeded");
        });

        const { result } = mount();

        act(() => result.current.addToCart(item("drill", ["SN-1"])));

        expect(result.current.itemCount).toBe(1);
        expect(console.error).toHaveBeenCalled();
    });
});
