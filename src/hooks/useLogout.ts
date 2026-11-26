import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { routes } from "@/config/routes";
import { logoutUser as logoutUserPortal } from "@/service/PublicService";
import { enqueueSnackbar } from "notistack";
import { useEndSession } from "@/hooks/useEndSession";

export function useLogout() {
    const navigate = useNavigate();
    const endSession = useEndSession();

    const { mutate: logout, isPending } = useMutation({
        mutationFn: logoutUserPortal,
        // Clear the client session whether or not the portal call succeeds: a
        // failed request must not leave the user "logged in" against a cookie
        // the server may already have dropped.
        onSettled: (_data, error) => {
            endSession();

            enqueueSnackbar(error ? error.message || "Failed to logout." : "Logout successful!", {
                variant: error ? "error" : "success",
                autoHideDuration: error ? 1500 : 1000,
            });

            navigate(routes.home(), { replace: true });
        },
    });

    return { logout, isPending };
}
