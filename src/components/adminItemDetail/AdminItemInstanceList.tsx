import type * as api from "@/api/shared/schema";
import type { DateRangeProps } from "./itemDetailTypes";
import Button from "@/components/ui/Button";
import EmptyInstancesList from "./EmptyInstancesList";
import AdminItemInstance from "./AdminItemInstance";
import { AiOutlinePlus } from "react-icons/ai";
import { useState } from "react";
import CreateInstance from "./CreateInstance";
import { useInstanceKPI } from "@/hooks/useInstanceKPI";

function AdminItemInstanceList({
    itemData,
    startDate,
    endDate,
}: Readonly<
    DateRangeProps & {
        itemData: api.ItemResponseDto;
    }
>) {
    const [isCreateInstance, setIsCreateInstance] = useState(false);

    const { instanceKPI } = useInstanceKPI({
        startDate,
        endDate,
    });

    const getKpiBySerialNumber = (serialNumber: string) => {
        return instanceKPI?.instancesKpi?.find((item) => item.serialNumber === serialNumber)?.kpi ?? "-";
    };

    const instances = itemData.instances ?? [];

    return (
        <>
            {/* The action belongs to the list it acts on, so it shares the list's
                header row instead of floating above the section. */}
            <section className="w-full px-6 pb-6 pt-2">
                <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">Instances</h3>
                        <span className="rounded-full bg-content2 px-2 py-0.5 text-xs font-medium tabular-nums text-foreground-600">
                            {instances.length}
                        </span>
                    </div>
                    <Button
                        size="sm"
                        className="shrink-0"
                        onPress={() => setIsCreateInstance(true)}
                        startContent={<AiOutlinePlus size={18} />}
                    >
                        Add Instance
                    </Button>
                </div>

                {instances.length === 0 ? (
                    <EmptyInstancesList />
                ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {instances.map((instance: api.ItemInstanceResponseDto) => (
                            <AdminItemInstance
                                key={instance.serialNumber}
                                instanceSerialNumber={instance.serialNumber}
                                isActive={instance.enabled}
                                kpi={getKpiBySerialNumber(instance.serialNumber)}
                                unavailablePeriods={instance.unavailablePeriods}
                            />
                        ))}
                    </div>
                )}
            </section>
            {isCreateInstance && (
                <CreateInstance onClose={() => setIsCreateInstance((prev) => !prev)} itemName={itemData.name} />
            )}
        </>
    );
}

export default AdminItemInstanceList;
