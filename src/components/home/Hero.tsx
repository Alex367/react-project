import type { RefObject } from "react";
import { IoGameControllerOutline } from "react-icons/io5";
import { PiBowlSteam, PiHouseLine } from "react-icons/pi";
import type { IconType } from "react-icons";
import ItemCategoryEnum from "@/enum/ItemCategoryEnum";
import Properties from "@/config/properties";
import Button from "@/components/ui/Button";
import type { HeroNavigationProps } from "./heroTypes";

/**
 * Compact hero that replaces the full-screen carousel: one headline, one
 * primary action, and the three category shortcuts the old slides pointed to.
 */

interface CategoryShortcut {
    label: string;
    category: string;
    icon: IconType;
}

const shortcuts: CategoryShortcut[] = [
    { label: "Gaming & entertainment", category: ItemCategoryEnum.ENTERTAINMENT, icon: IoGameControllerOutline },
    { label: "Home & theater", category: ItemCategoryEnum.HOUSEHOLD, icon: PiHouseLine },
    { label: "Kitchen appliances", category: ItemCategoryEnum.KITCHEN, icon: PiBowlSteam },
];

function Hero({ setSelectedCategory, setCurrentPage, itemsSectionRef }: Readonly<HeroNavigationProps>) {
    const scrollToItems = (ref: RefObject<HTMLElement | null>) => {
        ref.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleCategory = (category: string) => {
        const categoryKey = ItemCategoryEnum.getKeyFromValue(category) || category;
        setSelectedCategory(categoryKey);
        setCurrentPage(1);
        scrollToItems(itemsSectionRef);
    };

    const handleBrowseAll = () => {
        setSelectedCategory("");
        setCurrentPage(1);
        scrollToItems(itemsSectionRef);
    };

    return (
        <section className="border-b border-divider bg-content1">
            <div className="container mx-auto px-4 py-10 sm:py-14 lg:py-16">
                <div className="max-w-2xl">
                    <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                        Rent tech and appliances in {Properties.location.name}
                    </h1>
                    <p className="mt-3 max-w-xl text-base text-foreground-500 sm:mt-4 sm:text-lg">
                        Consoles, home theater and kitchen equipment delivered for as long as you need it — without the
                        need to buy.
                    </p>

                    <div className="mt-6 sm:mt-8">
                        <Button size="lg" onPress={handleBrowseAll} className="px-8">
                            Browse equipment
                        </Button>
                    </div>

                    <div className="mt-8 flex flex-wrap gap-2">
                        {shortcuts.map(({ label, category, icon: Icon }) => (
                            <button
                                key={category}
                                type="button"
                                onClick={() => handleCategory(category)}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-default-200
                                bg-content1 px-4 py-2 text-sm font-medium text-foreground-600 transition-colors
                                hover:border-default-300 hover:bg-content2 hover:text-foreground"
                            >
                                <Icon aria-hidden className="text-lg" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Hero;
