import { Divider } from "@heroui/react";
import type { IconType } from "react-icons";
import Card from "@/components/ui/Card";

interface SupportCondition {
    icon: IconType;
    title: string;
    items: string[];
}

function SupportConditions({ condition }: Readonly<{ condition: SupportCondition }>) {
    const Icon = condition.icon;

    return (
        <Card className="h-full">
            <div className="flex items-center gap-3 px-6 pb-3 pt-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-medium bg-content2 text-foreground">
                    <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{condition.title}</h3>
            </div>
            <Divider className="mx-auto w-[calc(100%-2rem)]" />
            <div className="p-6">
                <ul className="space-y-2.5">
                    {condition.items.map((item: string) => (
                        <li key={item} className="flex gap-2 text-sm text-foreground-500">
                            <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-default-400" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>
    );
}

export default SupportConditions;
