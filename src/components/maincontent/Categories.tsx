import type { ReactNode } from "react";

/**
 * Category rail: horizontal chip row on mobile, sticky sidebar card on lg+.
 */
function Categories({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <div className="mb-4 w-full lg:mb-0 lg:w-72 lg:shrink-0">
            <div className="lg:sticky lg:top-20 lg:rounded-large lg:border lg:border-divider lg:bg-content1 lg:p-3 lg:shadow-small">
                <h3 className="mb-3 hidden px-3 text-base font-semibold lg:block">Categories</h3>
                {children}
            </div>
        </div>
    );
}

export default Categories;
