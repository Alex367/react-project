import type { RefObject } from "react";

/** Controls the hero hands to the items section below it. */
export interface HeroNavigationProps {
    setSelectedCategory: (category: string) => void;
    setCurrentPage: (page: number) => void;
    itemsSectionRef: RefObject<HTMLElement | null>;
}
