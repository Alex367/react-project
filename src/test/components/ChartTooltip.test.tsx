import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ChartTooltip } from "@/components/ui/ChartTooltip";

afterEach(cleanup);

const payload = [
    {
        name: "Accrued",
        value: 2800000,
        color: "red",
        dataKey: "accrued",
        payload: { fullDate: "01/09/2026", label: "Week of 01/09" },
    },
];

describe("ChartTooltip", () => {
    it("stays hidden until a point is hovered", () => {
        const { container } = render(<ChartTooltip active={false} payload={payload} />);

        expect(container.innerHTML).toBe("");
    });

    it("heads with the row's date and prints each series value as is", () => {
        render(<ChartTooltip active payload={payload} />);

        expect(screen.getByText("01/09/2026")).toBeTruthy();
        expect(screen.getByText("2800000")).toBeTruthy();
    });

    it("takes the heading field and the value format from the chart", () => {
        render(<ChartTooltip active payload={payload} labelKey="label" formatValue={(value) => `IDR ${value}`} />);

        expect(screen.getByText("Week of 01/09")).toBeTruthy();
        expect(screen.getByText("IDR 2800000")).toBeTruthy();
    });
});
