import { FiAlertTriangle } from "react-icons/fi";
import AppModal from "../ui/AppModal";
import { Button } from "@heroui/react";
import type { SessionEndReason } from "@/context/SessionExpiredContext";

const MESSAGES: Record<SessionEndReason, string> = {
    displaced:
        "You are already logged in to this portal on another device or browser. For security reasons, you " +
        "have been signed out here. Please sign in again if you want to use this device.",
    expired: "Your session has expired. Please sign in again to continue.",
};

function SessionExpiredModal({ reason, onClose }: Readonly<{ reason: SessionEndReason; onClose: () => void }>) {
    return (
        <AppModal
            isOpen
            size="sm"
            title="Session ended"
            onClose={onClose}
            footer={
                <Button variant="ghost" onPress={onClose}>
                    Close
                </Button>
            }
        >
            <div className="flex items-start gap-3 rounded-xl bg-muted p-4">
                <FiAlertTriangle size={20} className="mt-0.5 shrink-0 text-destructive" />
                <p className="text-sm leading-relaxed">{MESSAGES[reason]}</p>
            </div>
        </AppModal>
    );
}

export default SessionExpiredModal;
