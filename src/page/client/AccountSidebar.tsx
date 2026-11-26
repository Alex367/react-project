import { useLogout } from "@/hooks/useLogout";
import { useState } from "react";
import ChangePassword from "@/components/auth/ChangePassword";
import { useClearPreReservation } from "@/hooks/useClearPreReservation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

function AccountSidebar() {
    const [changePassword, setChangePassword] = useState(false);

    const { logout } = useLogout();
    const { clearPreReservationAsync } = useClearPreReservation();

    async function logoutHandler() {
        // Best effort: release the server-side pre-reservation while the session
        // is still valid. The local teardown (cart, timer, caches) happens in
        // `logout()` regardless, so a failure here must not block sign-out.
        try {
            await clearPreReservationAsync();
        } catch {
            // ignored — the backend expires the reservation on its own
        }

        logout(undefined);
    }

    return (
        <Card className="p-6 sm:p-8 md:sticky md:top-24">
            <h2 className="mb-6 text-lg font-semibold tracking-tight text-foreground">Account Settings</h2>

            <div className="flex flex-col gap-3">
                <Button variant="secondary" onPress={() => setChangePassword((prev) => !prev)}>
                    Change Password
                </Button>

                <Button variant="danger-soft" onPress={logoutHandler}>
                    Log Out
                </Button>
            </div>

            {changePassword && <ChangePassword onClose={() => setChangePassword((prev) => !prev)} />}
        </Card>
    );
}

export default AccountSidebar;
