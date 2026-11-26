import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { routes } from "@/config/routes";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { statusIcon, type StatusTone } from "@/components/ui/statusTokens";
import Properties from "@/config/properties";

interface StatusPageProps {
    tone: StatusTone;
    /** Large label above the heading, e.g. "404". */
    code: string;
    title: string;
    description: ReactNode;
}

const iconTint: Record<StatusTone, string> = {
    info: "bg-info-50 text-info-600",
    success: "bg-success-50 text-success-600",
    warning: "bg-warning-50 text-warning-600",
    danger: "bg-danger-50 text-danger-600",
    neutral: "bg-content2 text-foreground-500",
};

/** Shared full-screen layout for the error and not-found routes. */
function StatusPage({ tone, code, title, description }: Readonly<StatusPageProps>) {
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
            <Card className="w-full max-w-md p-8 text-center sm:p-10">
                <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full [&>svg]:h-7 [&>svg]:w-7 ${iconTint[tone]}`}
                >
                    {statusIcon[tone]}
                </div>

                <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-foreground-400">{code}</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
                <p className="mt-3 text-sm text-foreground-500 sm:text-base">{description}</p>

                <Button onPress={() => navigate(routes.home())} className="mt-8 w-full sm:w-auto">
                    Back to {Properties.merchant.name}
                </Button>
            </Card>
        </div>
    );
}

export default StatusPage;
