import { routes } from "@/config/routes";
import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { ReactNode } from "react";

function ErrorFallback({
    children,
    title = "Something went wrong",
    description = "Try again",
    navigateTo = routes.home(),
    navigateToText = "Continue Shopping",
    onRetry,
}: Readonly<{
    children?: ReactNode;
    title?: string;
    description?: string;
    navigateTo?: string;
    navigateToText?: string;
    /** When given, the button retries in place instead of navigating to `navigateTo`. */
    onRetry?: () => void;
}>) {
    const navigate = useNavigate();

    const handlePress = onRetry ?? (() => navigate(navigateTo));

    return (
        <Card className="mx-auto max-w-lg">
            <div className="flex flex-col items-center gap-5 px-6 py-12 text-center sm:py-16">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-content2">{children}</div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h2>
                <p className="max-w-sm text-sm text-foreground-500 sm:text-base">{description}</p>
                <Button size="lg" className="mt-2 w-full sm:w-auto" onPress={handlePress}>
                    {navigateToText}
                </Button>
            </div>
        </Card>
    );
}

export default ErrorFallback;
