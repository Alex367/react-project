import { useMutation } from "@tanstack/react-query";
import { createClientAccount, createEmployeeAccount } from "@/service/PublicService";
import { enqueueSnackbar } from "notistack";
import type { RoleMode } from "@/context/AuthContext";
import { useRegistrationRateLimitContext } from "@/context/useRegistrationRateLimitContext";
import { ApiError } from "@/util/ApiError";

export function useCreateAccount(roleMode: RoleMode) {
    const { createRegistrationRateLimit, registrationSecondsLeft, isRateLimited, clearRegistrationRateLimit } =
        useRegistrationRateLimitContext();

    const mutation = useMutation({
        mutationFn: async ({
            firstName,
            lastName,
            email,
            phoneNumber,
            password,
            role,
        }: Parameters<typeof createEmployeeAccount>[0]) => {
            if (roleMode === "CLIENT") {
                return createClientAccount({ firstName, lastName, email, phoneNumber, password });
            } else if (roleMode === "EMPLOYEE") {
                return createEmployeeAccount({ firstName, lastName, email, phoneNumber, password, role });
            }
            enqueueSnackbar("Failed to login.", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
        onSuccess: async () => {
            clearRegistrationRateLimit();

            enqueueSnackbar("Account is created!", {
                variant: "success",
                autoHideDuration: 1000,
            });
        },
        onError: (error) => {
            const isRateLimited = error instanceof ApiError && error.status === 429;

            if (isRateLimited) {
                createRegistrationRateLimit(error.retryValue);
            }

            enqueueSnackbar(error?.message || "Failed to create account.", {
                variant: "error",
                autoHideDuration: 1500,
            });
        },
    });

    return {
        createAccount: mutation.mutate,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        isRateLimited,
        registrationSecondsLeft,
    };
}
