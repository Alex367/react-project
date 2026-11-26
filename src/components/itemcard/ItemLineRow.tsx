import CommonUtils from "@/util/CommonUtils";
import { BsCart3 } from "react-icons/bs";
import Badge from "@/components/ui/Badge";

export interface ItemLineRowProps {
    name: string;
    quantity: number;
    image?: string | null;
}

export default function ItemLineRow({ name, quantity, image }: Readonly<ItemLineRowProps>) {
    return (
        <div className="flex items-center gap-4 rounded-medium border border-divider bg-content2 p-3 sm:p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-small bg-content1 sm:h-20 sm:w-20">
                <img
                    src={CommonUtils.imageSrc(image)}
                    onError={CommonUtils.onImageError}
                    alt={name}
                    className="h-full w-full object-contain p-1"
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <p className="truncate text-base font-semibold text-foreground">{name}</p>

                <Badge icon={<BsCart3 size="14" />} className="shrink-0 self-start sm:self-auto">
                    {quantity} {quantity === 1 ? "item" : "items"}
                </Badge>
            </div>
        </div>
    );
}
