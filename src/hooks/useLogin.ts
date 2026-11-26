import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authenticateClient, authenticateEmployee } from "@/service/PublicService";
import { getClientAccountInfo } from "@/service/ClientService";
import { getAdminAccountInfo } from "@/service/EmployeeService";
import { useAuthContext } from "@/context/useAuthContext";
import { useCartContext } from "@/context/useCartContext";
import { usePreReserveActions } from "@/context/usePreReserveActions";
import { useSessionExpiredContext } from "@/context/useSessionExpiredContext";
import { enqueueSnackbar } from "notistack";
import type { RoleMode } from "@/context/AuthContext";
import { getEmployeeHomeByRole, routes } from "@/config/routes";
import { ApiError } from "@/util/ApiError";
import { useLoginRateLimitContext } from "@/context/useLoginRateLimitContext";

/** Credentials plus a caller flag controlling the post-login redirect. */
type LoginVariables = Parameters<typeof authenticateClient>[0] & { shouldNavigate?: boolean };

export function useLogin(roleMode: RoleMode) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { authType, loginUser } = useAuthContext();
    const { clearCart } = useCartContext();
    const { clearPreReserve } = usePreReserveActions();
    const { dismissSessionExpired } = useSessionExpiredContext();
    const { createLoginRateLimit, secondsLeft, isRateLimited, clearLoginRateLimit } = useLoginRateLimitContext();

    const mutation = useMutation({
        mutationFn: async ({ email, password }: LoginVariables) => {
            if (roleMode === "CLIENT") {
                return await authenticateClient({ email, password });
            } else if (roleMode === "EMPLOYEE") {
                return await authenticateEmployee({ email, password });
            }
            enqueueSnackbar("Failed to login.", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },

        onSuccess: async (_, variables) => {
            const shouldNavigate = variables?.shouldNavigate ?? true;
            const isRoleSwitch = authType !== null && authType !== roleMode;

            loginUser(roleMode);
            clearLoginRateLimit();

            dismissSessionExpired();

            // Abort anything still in flight for the old role.
            await queryClient.cancelQueries({ queryKey: ["user"] });

            if (isRoleSwitch) {
                clearPreReserve();
                clearCart();
                queryClient.removeQueries({ queryKey: ["clientOrders"] });
            }

            queryClient.removeQueries({
                queryKey: ["user"],
                predicate: (query) => query.queryKey[1] !== roleMode,
            });

            // One request for the new role. `useInfoUser` observes the same key
            // with `staleTime: Infinity`, so mounting observers reuse this result
            // instead of firing a second identical request.
            const notifySuccess = () =>
                enqueueSnackbar("Login successful!", {
                    variant: "success",
                    autoHideDuration: 1000,
                });

            if (roleMode === "CLIENT") {
                const client = await queryClient.query({
                    queryKey: ["user", "CLIENT"],
                    queryFn: getClientAccountInfo,
                });

                if (!client) return;

                notifySuccess();
                if (shouldNavigate) {
                    navigate(routes.clientAccount(), { replace: true });
                }
                return;
            }

            const employee = await queryClient.query({
                queryKey: ["user", "EMPLOYEE"],
                queryFn: getAdminAccountInfo,
            });

            notifySuccess();

            if (shouldNavigate) {
                navigate(getEmployeeHomeByRole(employee?.role), { replace: true });
            }
        },
        onError: (error) => {
            const isRateLimited = error instanceof ApiError && error.status === 429;

            if (isRateLimited) {
                createLoginRateLimit(error.retryValue);
            }

            enqueueSnackbar(error?.message || "Failed to login.", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        login: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        secondsLeft,
        isRateLimited,
    };
}
