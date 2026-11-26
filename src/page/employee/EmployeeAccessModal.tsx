import type React from "react";
import { useState } from "react";
import { Input } from "@heroui/react";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { useSnackbar } from "notistack";
import bcrypt from "bcryptjs";
import Properties from "@/config/properties";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import { useAuthContext } from "@/context/useAuthContext";
import ShowPasswordButton from "@/components/auth/ShowPasswordButton";
import { useEndSession } from "@/hooks/useEndSession";
import { logoutUser as logoutUserPortal } from "@/service/PublicService";

const EmployeeAccessModal = ({
    onClose,
    setIsOpenLogin,
}: Readonly<{
    onClose: () => void;
    setIsOpenLogin: (v: boolean) => void;
}>) => {
    const [isVisible, setIsVisible] = useState(false);
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { enqueueSnackbar } = useSnackbar();
    const { authType } = useAuthContext();
    const { clearPreReservationAsync } = useClearPreReservation();
    const endSession = useEndSession();

    const toggleVisibility = () => setIsVisible(!isVisible);

    /**
     * A client signed in on this device must be gone before the employee login:
     * release the reservation the backend is holding for them, drop the server
     * session, then wipe every local trace. Each step is best-effort — a failure
     * here must not strand the user in the modal with no way forward.
     */
    async function discardClientSession() {
        try {
            await clearPreReservationAsync();
        } catch {
            // The backend expires an abandoned pre-reservation on its own.
        }

        try {
            await logoutUserPortal();
        } catch {
            // The session may already be gone; the local teardown below still runs.
        }

        endSession();
    }

    async function handleVerify(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        if (isLoading) return;

        const hashCode = Properties.security.employeeAccessCode;

        if (!hashCode) {
            console.error("Employee access code not found in properties");
            enqueueSnackbar("Configuration error. Contact support", { variant: "error", autoHideDuration: 1500 });
            return;
        }

        if (!bcrypt.compareSync(password, hashCode)) {
            enqueueSnackbar("Invalid access code", { variant: "error", autoHideDuration: 1500 });
            return;
        }

        setIsLoading(true);

        try {
            // The reservation lives on the server even when the local cart is
            // empty (another tab may have cleared it), so this does not depend
            // on the cart having entries.
            if (authType === "CLIENT") {
                await discardClientSession();
            }

            onClose();
            setIsOpenLogin(true);
            enqueueSnackbar("Access confirmed. Please log in", { variant: "success", autoHideDuration: 1000 });
        } catch (error) {
            console.error("Error during access verification:", error);
            enqueueSnackbar("Verification failed. Please try again", { variant: "error", autoHideDuration: 1500 });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <AppModal isOpen onClose={onClose} size="sm" title="Employee Access">
            <form onSubmit={handleVerify}>
                <div className="relative">
                    <Input
                        type={isVisible ? "text" : "password"}
                        placeholder="Access code"
                        label="Access code"
                        labelPlacement="outside"
                        value={password}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                        fullWidth
                        aria-label="Employee access code"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                        required
                        isInvalid={false}
                    />
                    <ShowPasswordButton toggleVisibility={toggleVisibility} isVisible={isVisible} />
                </div>

                <div className="mt-6 flex flex-col gap-3">
                    <Button type="submit" size="lg" className="w-full" isDisabled={isLoading}>
                        {isLoading ? "Verifying..." : "Submit"}
                    </Button>

                    <p className="text-center text-sm text-foreground-400">Please enter an employee access code</p>
                </div>
            </form>
        </AppModal>
    );
};

export default EmployeeAccessModal;
