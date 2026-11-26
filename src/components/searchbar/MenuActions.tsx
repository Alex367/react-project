import { routes } from "@/config/routes";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import { Badge } from "@heroui/react";
import Button from "@/components/ui/Button";
import { PiMagnifyingGlassBold } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import { BsCart3 } from "react-icons/bs";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useAuthContext } from "@/context/useAuthContext";
import { useCartContext } from "@/context/useCartContext";
import LoginModal from "../auth/LoginModal";
import RegistrationModal from "../auth/RegistrationModal";
import { VscAccount } from "react-icons/vsc";

function MenuActions({ setIsSearchModalOpen }: Readonly<{ setIsSearchModalOpen: Dispatch<SetStateAction<boolean>> }>) {
    const { itemCount } = useCartContext();
    const navigate = useNavigate();
    const { authType } = useAuthContext();
    const { data: userInfoData, isPending } = useInfoUser();
    const [isOpenLogin, setIsOpenLogin] = useState(false);
    const [isOpenRegistration, setIsOpenRegistration] = useState(false);

    const isAuthenticated = !!userInfoData;

    let accountLabel = "Sign in";
    if (isPending && authType) {
        accountLabel = "Loading...";
    } else if (isAuthenticated && authType === "CLIENT") {
        accountLabel = "Account";
    }

    return (
        <div className="flex flex-row items-center justify-center gap-1">
            <Button
                isIconOnly
                variant="ghost"
                aria-label="Search"
                onPress={() => setIsSearchModalOpen((prev: boolean) => !prev)}
                className="text-foreground-500 hover:text-foreground"
            >
                <PiMagnifyingGlassBold className="h-5 w-5" />
            </Button>

            <Button
                variant="ghost"
                size="sm"
                onPress={() =>
                    isAuthenticated && authType === "CLIENT" ? navigate(routes.clientAccount()) : setIsOpenLogin(true)
                }
                className="text-foreground-500 hover:text-foreground"
            >
                <span className="flex items-center justify-center gap-2">
                    <VscAccount className="h-5 w-5 sm:hidden" />
                    <span className="text-center">{accountLabel}</span>
                </span>
            </Button>

            {isAuthenticated && authType === "CLIENT" && (
                <Button
                    isIconOnly
                    variant="ghost"
                    aria-label="Cart"
                    onPress={() => navigate(routes.cart())}
                    className="overflow-visible text-foreground-500 hover:text-foreground"
                >
                    <Badge
                        content={itemCount > 0 ? itemCount : null}
                        isInvisible={itemCount === 0 || itemCount == null}
                        color="primary"
                        shape="circle"
                        size="sm"
                    >
                        <BsCart3 className="h-5 w-5" />
                    </Badge>
                </Button>
            )}

            {isOpenLogin && (
                <LoginModal
                    onClose={() => setIsOpenLogin((prev: boolean) => !prev)}
                    onSwitchToRegister={() => {
                        setIsOpenLogin((prev: boolean) => !prev);
                        setIsOpenRegistration((prev: boolean) => !prev);
                    }}
                />
            )}
            {isOpenRegistration && (
                <RegistrationModal
                    onClose={() => setIsOpenRegistration((prev: boolean) => !prev)}
                    onSwitchToLogin={() => {
                        setIsOpenLogin((prev: boolean) => !prev);
                        setIsOpenRegistration((prev: boolean) => !prev);
                    }}
                />
            )}
        </div>
    );
}

export default MenuActions;
