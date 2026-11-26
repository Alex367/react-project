import { getEmployeeHomeByRole, routes } from "@/config/routes";
import Properties from "@/config/properties";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import EmployeeAccessModal from "@/page/employee/EmployeeAccessModal";
import { useInfoUser } from "@/hooks/useInfoUser";
import { useAuthContext } from "@/context/useAuthContext";
import RegistrationModal from "../auth/RegistrationModal";
import LoginModal from "../auth/LoginModal";

const Footer = () => {
    const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
    const [isOpenLogin, setIsOpenLogin] = useState(false);
    const [isOpenRegistration, setIsOpenRegistration] = useState(false);
    const navigate = useNavigate();

    const { data: userInfoData } = useInfoUser();
    const { authType } = useAuthContext();

    const isAuthenticated = !!userInfoData;

    const openEmployeeModal = () => {
        setIsEmployeeModalOpen(true);
    };

    const closeEmployeeModal = () => {
        setIsEmployeeModalOpen(false);
    };

    const handleEmployeeClick =
        isAuthenticated && authType === "EMPLOYEE"
            ? () => navigate(getEmployeeHomeByRole(userInfoData?.role), { replace: true })
            : openEmployeeModal;

    return (
        <>
            <footer className="mt-auto w-full border-t border-divider bg-content1">
                <div className="container mx-auto px-4 pb-24 pt-3 md:py-3">
                    <div className="flex flex-col items-center gap-0.5 md:flex-row md:justify-between md:gap-4">
                        {/* On phones the copyright line already carries the name, so the
                            standalone wordmark would just repeat it two rows above. */}
                        <span className="hidden text-sm font-bold tracking-tight text-foreground md:inline">
                            {Properties.merchant.name}
                        </span>

                        {/* Wraps to a clean stack on the narrowest phones, so the two
                            links are spaced apart rather than split by a separator
                            that would be stranded on its own row. */}
                        <div className="flex flex-wrap items-center justify-center gap-x-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="px-2 text-xs font-normal text-foreground-500 hover:text-foreground"
                                onPress={() => navigate(routes.support())}
                            >
                                Contacts and Conditions
                            </Button>

                            <Button
                                variant="ghost"
                                size="sm"
                                className="px-2 text-xs font-normal text-foreground-500 hover:text-foreground"
                                onPress={handleEmployeeClick}
                            >
                                Are you an employee?
                            </Button>
                        </div>

                        <span className="text-xs text-foreground-500">
                            © {new Date().getFullYear()} {Properties.merchant.name}
                        </span>
                    </div>
                </div>
            </footer>

            {isEmployeeModalOpen && (
                <EmployeeAccessModal onClose={closeEmployeeModal} setIsOpenLogin={setIsOpenLogin} />
            )}

            {isOpenLogin && (
                <LoginModal
                    onClose={() => setIsOpenLogin((prev) => !prev)}
                    onSwitchToRegister={() => {
                        setIsOpenLogin((prev) => !prev);
                        setIsOpenRegistration((prev) => !prev);
                    }}
                    roleMode={"EMPLOYEE"}
                />
            )}
            {isOpenRegistration && (
                <RegistrationModal
                    onClose={() => setIsOpenRegistration((prev) => !prev)}
                    onSwitchToLogin={() => {
                        setIsOpenLogin((prev) => !prev);
                        setIsOpenRegistration((prev) => !prev);
                    }}
                    roleMode={"EMPLOYEE"}
                />
            )}
        </>
    );
};

export default Footer;
