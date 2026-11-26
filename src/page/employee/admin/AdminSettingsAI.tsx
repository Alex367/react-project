import { Card, CardBody, Spinner, Switch } from "@heroui/react";
import { RiRobot2Line } from "react-icons/ri";
import { useToggleAiChat } from "@/hooks/useToggleAiChat";
import { useGetAIStatus } from "@/hooks/useGetAIStatus";
import Alert from "@/components/ui/Alert";

function AdminSettingsAI() {
    const { isPending: isLoading, statusAIChat, isError } = useGetAIStatus();
    const { toggleAI, isPending: isToggling } = useToggleAiChat();

    const enabled = statusAIChat?.data?.enabled;

    function handleToggle(next: boolean) {
        toggleAI({ enabled: next });
    }

    if (isLoading) {
        return (
            <Card className="shadow-small border border-divider">
                <CardBody className="h-96 flex items-center justify-center">
                    <Spinner color="primary" size="md" label="Loading AI status..." />
                </CardBody>
            </Card>
        );
    }

    return (
        <Card className="shadow-small border border-divider overflow-hidden">
            <div className="px-6 py-5 border-b border-divider bg-content2">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-medium bg-content3 text-foreground shrink-0">
                        <RiRobot2Line className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">AI</h2>
                        <p className="text-xs tracking-wider text-default-500">
                            Control the AI assistant available to customers
                        </p>
                    </div>
                </div>
            </div>

            <CardBody className="p-6">
                {isError ? (
                    <Alert tone="danger">Failed to fetch AI status. Please try again later.</Alert>
                ) : (
                    <div className="rounded-medium border border-divider bg-content2 p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h3 className="text-base font-semibold text-foreground mb-1">AI Support Chat</h3>
                                <p className="text-sm text-foreground-500">
                                    {enabled ? "AI support is currently enabled." : "AI support is currently disabled."}
                                </p>
                            </div>

                            <Switch
                                isSelected={enabled}
                                onValueChange={handleToggle}
                                isDisabled={isToggling}
                                aria-label="Enable AI chat support"
                                color="success"
                            />
                        </div>
                    </div>
                )}
            </CardBody>
        </Card>
    );
}

export default AdminSettingsAI;
