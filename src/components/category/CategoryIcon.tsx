import ItemCategoryEnum from "@/enum/ItemCategoryEnum";
import { IoGameControllerOutline } from "react-icons/io5";
import { PiBowlSteam, PiCube, PiDrop, PiHouseLine, PiPersonSimpleRun } from "react-icons/pi";
import { IoIosDesktop } from "react-icons/io";
import type { IconType } from "react-icons";

const categoryIconMap: Record<string, IconType> = {
    [ItemCategoryEnum.ENTERTAINMENT]: IoGameControllerOutline,
    [ItemCategoryEnum.WORKSPACE]: IoIosDesktop,
    [ItemCategoryEnum.KITCHEN]: PiBowlSteam,
    [ItemCategoryEnum.HOUSEHOLD]: PiHouseLine,
    [ItemCategoryEnum.CLIMATE]: PiDrop,
    [ItemCategoryEnum.FITNESS]: PiPersonSimpleRun,
};

const CategoryIcon = ({ category }: Readonly<{ category: string }>) => {
    const Icon = categoryIconMap[category] || PiCube;

    return (
        <span className="flex h-6 w-6 items-center justify-center text-xl" aria-hidden>
            <Icon />
        </span>
    );
};

export default CategoryIcon;
