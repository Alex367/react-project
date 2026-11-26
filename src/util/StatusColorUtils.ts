import OrderStatusEnum from "@/enum/OrderStatusEnum";
import type { StatusTone } from "@/components/ui/statusTokens";

const StatusColorUtils = {
    /** Order status → design-system tone; mirrors the kanban lane dot colors. */
    getOrderStatusTone(status: string | null | undefined): StatusTone {
        switch (status?.toUpperCase()) {
            case OrderStatusEnum.PLACED.toUpperCase():
                return "info";
            case OrderStatusEnum.DELIVERING.toUpperCase():
                return "warning";
            case OrderStatusEnum.ACTIVE.toUpperCase():
                return "success";
            case OrderStatusEnum.CANCELLED.toUpperCase():
                return "danger";
            default:
                return "neutral";
        }
    },
};

export default StatusColorUtils;
