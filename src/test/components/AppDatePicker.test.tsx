import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import AppDatePicker from "@/components/ui/AppDatePicker";

afterEach(cleanup);

function segmentsInvalid() {
    return screen.getAllByRole("spinbutton").map((segment) => segment.getAttribute("aria-invalid"));
}

describe("AppDatePicker", () => {
    it("stays valid without a caller's error, even outside its own range", () => {
        render(<AppDatePicker label="To" value="2026-08-01" onChange={vi.fn()} minValue="2026-09-01" />);

        expect(segmentsInvalid()).not.toContain("true");
    });

    it("shows the caller's error and ties it to the field", () => {
        render(
            <AppDatePicker
                label="To"
                value="2026-08-01"
                onChange={vi.fn()}
                minValue="2026-09-01"
                errorMessage="The end date is before the start date."
            />,
        );

        expect(segmentsInvalid()).toEqual(["true", "true", "true"]);
        expect(screen.getByRole("group", { name: "To" })).toHaveAccessibleDescription(
            expect.stringContaining("The end date is before the start date."),
        );
    });
});
