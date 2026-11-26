import { type FallbackProps, getErrorMessage } from "react-error-boundary";
import { IoAlertCircleOutline } from "react-icons/io5";
import Properties from "@/config/properties";

const merchantName = Properties.merchant.name;

function ErrorFallbackBoundary({ error, resetErrorBoundary }: Readonly<FallbackProps>) {
    const details = import.meta.env.DEV ? getErrorMessage(error) : undefined;
    const stack = import.meta.env.DEV && error instanceof Error ? error.stack : undefined;

    return (
        <div
            role="alert"
            className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10 text-foreground"
        >
            <div className="w-full max-w-md rounded-large border border-divider bg-content1 p-8 text-center shadow-medium sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger-50 text-danger-600">
                    <IoAlertCircleOutline aria-hidden className="h-7 w-7" />
                </div>

                <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-foreground-400">Error</p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Something went wrong</h1>
                <p className="mt-3 text-sm text-foreground-500 sm:text-base">
                    {merchantName} hit an unexpected problem and could not finish loading this page. Your data is safe —
                    please try again in a moment.
                </p>

                <button
                    type="button"
                    onClick={resetErrorBoundary}
                    className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-medium bg-primary px-5 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto"
                >
                    Try again
                </button>

                {details && (
                    <details className="mt-6 rounded-medium border border-divider bg-content2 p-3 text-left">
                        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-foreground-500">
                            Technical details (development only)
                        </summary>
                        <p className="mt-2 break-words text-sm font-medium text-danger-600">{details}</p>
                        {stack && (
                            <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap break-words text-xs text-foreground-500">
                                {stack}
                            </pre>
                        )}
                    </details>
                )}
            </div>
        </div>
    );
}

export default ErrorFallbackBoundary;
