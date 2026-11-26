import type { RoleMode } from "@/context/AuthContext";
import { Input } from "@heroui/react";
import { useForm } from "react-hook-form";
import { useState } from "react";
import ShowPasswordButton from "./ShowPasswordButton";
import { useLogin } from "@/hooks/useLogin";
import AppModal from "@/components/ui/AppModal";
import Button from "@/components/ui/Button";
import { formatTimeLeft } from "@/util/GlobalFunctions";

function LoginModal({
    onClose,
    onSwitchToRegister,
    onLoginSuccess,
    roleMode = "CLIENT",
    shouldNavigate = true,
}: Readonly<{
    onClose: () => void;
    onSwitchToRegister: () => void;
    onLoginSuccess?: () => void | Promise<void>;
    roleMode?: RoleMode;
    shouldNavigate?: boolean;
}>) {
    const [isVisible, setIsVisible] = useState(false);
    const toggleVisibility = () => setIsVisible(!isVisible);

    const { register, handleSubmit } = useForm({ mode: "onChange" });

    const { login, isPending: isLoading, secondsLeft, isRateLimited } = useLogin(roleMode);

    const onSubmit = (data: Record<string, string>) => {
        if (isRateLimited) return;

        const { email, password } = data;
        if (!email || !password) return;

        login(
            { email, password, shouldNavigate },
            {
                onSuccess: () => {
                    onClose();
                    onLoginSuccess?.();
                },
            },
        );
    };

    return (
        <AppModal isOpen onClose={onClose} size="sm" title="Sign in">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="mb-8">
                    <Input
                        {...register("email", { required: true })}
                        label="Email"
                        placeholder="Email"
                        labelPlacement="outside"
                        type="email"
                        autoComplete="email"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                        isInvalid={false}
                    />
                </div>

                <div className="relative">
                    <Input
                        {...register("password", { required: true })}
                        label="Password"
                        placeholder="••••••••"
                        labelPlacement="outside"
                        type={isVisible ? "text" : "password"}
                        autoComplete="current-password"
                        classNames={{
                            label: "input-field-label",
                            input: "input-field",
                            inputWrapper: "input-field-wrapper",
                        }}
                        isInvalid={false}
                    />
                    <ShowPasswordButton toggleVisibility={toggleVisibility} isVisible={isVisible} />
                </div>

                <div className="mt-6 flex flex-col gap-2">
                    {isRateLimited ? (
                        <p className="w-full text-center text-sm font-medium text-warning-700">
                            Too many login attempts, try again in{" "}
                            <span className="font-semibold tabular-nums">{formatTimeLeft(secondsLeft)}</span>
                        </p>
                    ) : (
                        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
                            {isLoading ? "Logging in..." : "Sign in"}
                        </Button>
                    )}

                    <Button variant="ghost" size="sm" onPress={onSwitchToRegister} className="w-full">
                        Don't have an account?
                    </Button>
                </div>
            </form>
        </AppModal>
    );
}

export default LoginModal;
