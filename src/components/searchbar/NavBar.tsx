import { routePatterns, routes } from "@/config/routes";
import { useState } from "react";
import SearchModal from "@/page/common/SearchModal";
import Logo from "./Logo";
import MiddleMenu from "./MiddleMenu";
import MenuActions from "./MenuActions";
import LocationSelector from "./LocationSelector";
import DurationSelector from "./DurationSelector";
import { matchPath, useLocation } from "react-router-dom";

const CHECKOUT_PAGE = routes.clientCheckout();
const CART_PAGE = routes.cart();

const NavBar = () => {
    const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
    const location = useLocation();

    const shouldHideMiddleMenu =
        location.pathname === CHECKOUT_PAGE ||
        location.pathname === CART_PAGE ||
        matchPath(routePatterns.clientOrder, location.pathname);

    return (
        <header className="sticky top-0 z-nav border-b border-divider bg-background/85 backdrop-blur-md">
            <nav className="container mx-auto flex flex-wrap items-center justify-between gap-y-3 px-4 py-3">
                <div className="order-1">
                    <Logo />
                </div>
                <div className="order-2 md:order-3">
                    <MenuActions setIsSearchModalOpen={setIsSearchModalOpen} />
                </div>
                {!shouldHideMiddleMenu && (
                    <div className="order-3 flex w-full justify-center md:order-2 md:w-auto">
                        <MiddleMenu>
                            <LocationSelector />
                            <DurationSelector />
                        </MiddleMenu>
                    </div>
                )}
            </nav>
            {isSearchModalOpen && <SearchModal onClose={() => setIsSearchModalOpen((prev) => !prev)} />}
        </header>
    );
};

export default NavBar;
