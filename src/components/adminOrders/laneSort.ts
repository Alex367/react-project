import type * as api from "@/api/shared/schema";
import type { OrderStatusKey } from "./orderBoardTypes";

// Work queues read top-down: what must be shipped or delivered soonest comes first.
const EARLIEST_START_FIRST: ReadonlySet<OrderStatusKey> = new Set(["PLACED", "DELIVERING"]);

export function defaultLaneSort(category: OrderStatusKey): api.SortDirectionEnum {
    return EARLIEST_START_FIRST.has(category) ? "ASC" : "DESC";
}
