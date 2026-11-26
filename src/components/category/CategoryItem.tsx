import CategoryIcon from "./CategoryIcon";
import CategoryCounter from "./CategoryCounter";
import { HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { cx } from "@/components/ui/cx";

interface CategoryItemProps {
    category: string;
    name: string;
    count: number;
    isActive: boolean;
    onClick: () => void;
}

/** Pill in the mobile chip row, full-width row inside the desktop sidebar. */
const CategoryItem = ({ category, name, count, isActive, onClick }: Readonly<CategoryItemProps>) => {
    return (
        <button
            type="button"
            className={cx(
                "group flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm",
                "transition-colors lg:w-full lg:gap-3 lg:rounded-medium lg:px-3",
                isActive
                    ? "border-divider bg-content2 font-medium text-foreground"
                    : "border-transparent text-foreground-600 hover:bg-content2 hover:text-foreground",
            )}
            onClick={onClick}
            aria-pressed={isActive}
            aria-label={`${name} category ${isActive ? ", selected" : ""}`}
        >
            {category === "__all__" ? (
                <span className="flex h-6 w-6 items-center justify-center text-xl" aria-hidden>
                    <HiOutlineMagnifyingGlass />
                </span>
            ) : (
                <CategoryIcon category={category} />
            )}
            <span className="whitespace-nowrap lowercase first-letter:capitalize lg:flex-1 lg:text-left">{name}</span>
            <CategoryCounter count={count} />
        </button>
    );
};

export default CategoryItem;
