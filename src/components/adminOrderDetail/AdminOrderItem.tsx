import CommonUtils from "@/util/CommonUtils";
import { Card, CardBody } from "@heroui/react";
import { useState } from "react";
import type * as api from "@/api/shared/schema";
import AdminOrderItemInstance from "./AdminOrderItemInstance";

function AdminOrderItem({ item }: Readonly<{ item: api.ItemResponseDto }>) {
    const [expanded, setExpanded] = useState(false);

    const toggleExpanded = () => {
        setExpanded(!expanded);
    };

    return (
        <Card className="mb-4 shadow-medium">
            <CardBody className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                    {item.files && item.files.length > 0 && (
                        <div className="h-32 w-full flex-shrink-0 overflow-hidden rounded-medium bg-content2 md:w-32">
                            <img
                                src={CommonUtils.imageSrc(item.files[0])}
                                onError={CommonUtils.onImageError}
                                alt={item.name}
                                className="h-full w-full object-contain p-1.5"
                            />
                        </div>
                    )}
                    <div className="flex-grow">
                        <h3 className="text-lg font-medium mb-2">{item.name}</h3>
                        <p className="text-sm text-foreground-500 mb-2">{item.description}</p>

                        {/* Item instances */}
                        {item.instances && item.instances.length > 0 ? (
                            <div className="mt-3">
                                <button
                                    type="button"
                                    className="flex items-center cursor-pointer mb-2"
                                    onClick={toggleExpanded}
                                >
                                    <div className="text-sm font-medium flex items-center">
                                        <span
                                            className={`mr-1 transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                className="h-4 w-4"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 5l7 7-7 7"
                                                />
                                            </svg>
                                        </span>
                                        Instances ({item.instances.length})
                                    </div>
                                </button>
                                <div
                                    className={`overflow-hidden transition-all duration-300 ease-in-out ${expanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}
                                >
                                    <div className="border-l-2 border-divider pl-3 ml-1">
                                        {item.instances.map((instance: api.ItemInstanceResponseDto, idx: number) => (
                                            <AdminOrderItemInstance
                                                key={`instance-${instance.serialNumber || idx}`}
                                                instance={instance}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-foreground-500 italic">No instances available</p>
                        )}
                    </div>
                </div>
            </CardBody>
        </Card>
    );
}

export default AdminOrderItem;
