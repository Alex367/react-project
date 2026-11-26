import CategoryItem from "./CategoryItem";
import ItemCategoryEnum from "@/enum/ItemCategoryEnum";
import { useCategoriesQuantity } from "@/hooks/useCategoriesQuantity";
import Skeleton from "@/components/ui/Skeleton";

interface CategoryListProps {
    selectedCategory: string;
    onCategoryClick: (category: string) => void;
}

const CategoryList = ({ selectedCategory, onCategoryClick }: Readonly<CategoryListProps>) => {
    let totalCount: number;
    let categoryCountMap: Record<string, number>;

    const { isPending, categoriesQuantity, isError } = useCategoriesQuantity();

    // Keys and values are identical for this enum, so one list covers both.
    const data = ItemCategoryEnum.getValues();

    if (isPending) {
        return (
            <div aria-label="Loading categories" className="flex gap-2 lg:flex-col" role="status">
                {["a", "b", "c", "d"].map((key) => (
                    <Skeleton key={key} className="h-11 w-28 rounded-full lg:w-full lg:rounded-medium" />
                ))}
            </div>
        );
    }
    if (!isError && categoriesQuantity) {
        totalCount = categoriesQuantity.reduce((sum, item) => sum + (item.count ?? 0), 0);
        categoryCountMap = categoriesQuantity.reduce<Record<string, number>>((acc, { category, count }) => {
            if (category) acc[category] = count ?? 0;
            return acc;
        }, {});
    } else {
        totalCount = 0;
        categoryCountMap = {};
    }

    return (
        <div>
            <div
                className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
                lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
            >
                <CategoryItem
                    category="__all__"
                    name="All Items"
                    count={totalCount}
                    isActive={selectedCategory === ""}
                    onClick={() => onCategoryClick("")}
                />

                {data.map((key) => {
                    return (
                        <CategoryItem
                            key={key}
                            category={key}
                            name={key}
                            count={categoryCountMap[key] ?? 0}
                            isActive={selectedCategory === key}
                            onClick={() => onCategoryClick(key)}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default CategoryList;
