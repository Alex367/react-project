import { Spinner } from "@heroui/react";

function LoadingSpinner() {
    return (
        <div className="flex h-screen items-center justify-center">
            <Spinner color="primary" size="lg" aria-label="Loading" />
        </div>
    );
}

export default LoadingSpinner;
