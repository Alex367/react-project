import type * as api from "@/api/shared/schema";
import type { ProcessingFilter } from "./orderBoardTypes";

export function matchesProcessingFilter(order: api.OrderResponseDto, filter: ProcessingFilter) {
    return filter === "ALL" || order.processingState === filter;
}
