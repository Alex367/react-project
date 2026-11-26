import { describe, expect, it } from "vitest";
import type * as api from "@/api/shared/schema";
import { buildPreReserveItems, formatTimeLeft, toCartItem, transformItemCartObject } from "@/util/GlobalFunctions";

const item: api.ItemResponseDto = {
    name: "Sony PlayStation 5",
    description: "Next-gen gaming console",
    category: "ENTERTAINMENT",
    pricings: [
        {
            currency: "IDR",
            pricePerWeek: "150000",
            pricePerMonth: "500000",
            pricePerTwoMonths: "900000",
            pricePerThreeMonths: "1200000",
        },
    ],
    files: ["https://cdn.example.com/3f2c9a4e.jpg"],
    instances: [{ serialNumber: "SN-98765-XYZ", enabled: true, unavailablePeriods: [] }],
};

const cost: api.RentalCostCalculationResponseDto = {
    currency: "IDR",
    rentalCost: {
        totalRentalCost: "300000",
        pricingTier: "WEEKLY",
        items: [{ itemName: "Sony PlayStation 5", quantity: 2, unitRentalCost: "150000" }],
    },
    securityDeposit: {
        totalSecurityDeposit: "100000",
        items: [{ itemName: "Sony PlayStation 5", quantity: 2, unitSecurityDeposit: "50000" }],
    },
};

describe("buildPreReserveItems", () => {
    it("maps cart entries to the item name and its serial numbers", () => {
        const entries = [{ item: { name: "Sony PlayStation 5" }, serialNumbers: ["SN-1", "SN-2"] }];

        expect(buildPreReserveItems(entries)).toEqual([
            { itemName: "Sony PlayStation 5", instancesSerialNumbers: ["SN-1", "SN-2"] },
        ]);
    });

    it("returns an empty payload for an empty cart", () => {
        expect(buildPreReserveItems([])).toEqual([]);
    });

    it("sends an empty serial list rather than null", () => {
        expect(buildPreReserveItems([{ item: { name: "Sony PlayStation 5" }, serialNumbers: null }])).toEqual([
            { itemName: "Sony PlayStation 5", instancesSerialNumbers: [] },
        ]);
    });

    it("sends an empty name rather than undefined when the entry has no item", () => {
        expect(buildPreReserveItems([{ serialNumbers: ["SN-1"] }])).toEqual([
            { itemName: "", instancesSerialNumbers: ["SN-1"] },
        ]);
    });

    it("maps every entry in the cart", () => {
        const entries = [
            { item: { name: "A" }, serialNumbers: ["SN-1"] },
            { item: { name: "B" }, serialNumbers: ["SN-2", "SN-3"] },
        ];

        expect(buildPreReserveItems(entries)).toHaveLength(2);
    });
});

describe("toCartItem", () => {
    it("carries the item fields the cart renders", () => {
        const cartItem = toCartItem(item);

        expect(cartItem.name).toBe("Sony PlayStation 5");
        expect(cartItem.description).toBe("Next-gen gaming console");
        expect(cartItem.category).toBe("ENTERTAINMENT");
        expect(cartItem.files).toEqual(["https://cdn.example.com/3f2c9a4e.jpg"]);
    });

    it("turns nullable pricings and instances into empty arrays", () => {
        const cartItem = toCartItem({ ...item, pricings: null, instances: null });

        expect(cartItem.pricings).toEqual([]);
        expect(cartItem.instances).toEqual([]);
    });

    it("turns missing instances into an empty array", () => {
        const withoutInstances: api.ItemResponseDto = { ...item };
        delete withoutInstances.instances;

        expect(toCartItem(withoutInstances).instances).toEqual([]);
    });
});

describe("transformItemCartObject", () => {
    it("attaches the per-unit rental cost and deposit for the matching item", () => {
        const cartItem = transformItemCartObject(item, cost);

        expect(cartItem.unitRentalCost).toBe("150000");
        expect(cartItem.unitSecurityDeposit).toBe("50000");
    });

    it("keeps the item fields alongside the costs", () => {
        expect(transformItemCartObject(item, cost).name).toBe("Sony PlayStation 5");
    });

    it("leaves the costs null when the calculation covers another item", () => {
        const cartItem = transformItemCartObject({ ...item, name: "Dyson Fan" }, cost);

        expect(cartItem.unitRentalCost).toBeNull();
        expect(cartItem.unitSecurityDeposit).toBeNull();
    });

    it("leaves the costs null when the calculation returned no items", () => {
        const empty: api.RentalCostCalculationResponseDto = {
            currency: "IDR",
            rentalCost: { totalRentalCost: "0", pricingTier: "WEEKLY", items: [] },
            securityDeposit: { totalSecurityDeposit: "0", items: [] },
        };

        const cartItem = transformItemCartObject(item, empty);

        expect(cartItem.unitRentalCost).toBeNull();
        expect(cartItem.unitSecurityDeposit).toBeNull();
    });

    it("picks the entry belonging to this item out of a multi-item calculation", () => {
        const multi: api.RentalCostCalculationResponseDto = {
            currency: "IDR",
            rentalCost: {
                totalRentalCost: "450000",
                pricingTier: "WEEKLY",
                items: [
                    { itemName: "Dyson Fan", quantity: 1, unitRentalCost: "90000" },
                    { itemName: "Sony PlayStation 5", quantity: 1, unitRentalCost: "150000" },
                ],
            },
            securityDeposit: {
                totalSecurityDeposit: "150000",
                items: [
                    { itemName: "Dyson Fan", quantity: 1, unitSecurityDeposit: "30000" },
                    { itemName: "Sony PlayStation 5", quantity: 1, unitSecurityDeposit: "50000" },
                ],
            },
        };

        const cartItem = transformItemCartObject(item, multi);

        expect(cartItem.unitRentalCost).toBe("150000");
        expect(cartItem.unitSecurityDeposit).toBe("50000");
    });
});

describe("formatTimeLeft", () => {
    it("formats hours, minutes and seconds with padding", () => {
        expect(formatTimeLeft((1 * 3600 + 2 * 60 + 3) * 1000)).toBe("01:02:03");
    });

    it("shows zero once the deadline has passed", () => {
        expect(formatTimeLeft(0)).toBe("00:00:00");
        expect(formatTimeLeft(-5000)).toBe("00:00:00");
    });

    it("rounds part seconds down", () => {
        expect(formatTimeLeft(1999)).toBe("00:00:01");
    });

    it("keeps counting past 24 hours instead of wrapping", () => {
        expect(formatTimeLeft(25 * 3600 * 1000)).toBe("25:00:00");
    });
});
