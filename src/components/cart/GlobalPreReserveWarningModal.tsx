import { IoTimeOutline } from "react-icons/io5";
import AppModal from "@/components/ui/AppModal";
import Alert from "@/components/ui/Alert";

function GlobalPreReserveWarningModal({ onClose }: Readonly<{ onClose: () => void }>) {
    return (
        <AppModal isOpen onClose={onClose} size="sm" title="Pre-reservation">
            <div className="flex flex-col items-center justify-center gap-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-warning-50 text-warning-600">
                    <IoTimeOutline aria-hidden className="h-8 w-8" />
                </div>

                <div className="space-y-1.5 text-center">
                    <h3 className="text-lg font-semibold text-foreground">Your pre-reservation is expiring soon</h3>
                    <p className="text-sm text-foreground-500">
                        You have <span className="font-semibold text-warning-700">5 minutes</span> remaining to complete
                        booking before it expires
                    </p>
                </div>

                <Alert tone="warning" className="w-full">
                    Please finalize your reservation to secure your spot
                </Alert>
            </div>
        </AppModal>
    );
}

export default GlobalPreReserveWarningModal;
