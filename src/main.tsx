import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { initVisualViewportUnits } from "./util/VisualViewportUnits";
import { initKeyboardDismissGuard } from "./util/KeyboardDismissGuard";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallbackBoundary from "./components/ui/ErrorFallbackBoundary";

initVisualViewportUnits();
initKeyboardDismissGuard();

const container = document.getElementById("root");
if (!container) {
    throw new Error("Root container #root is missing from index.html");
}

const root = ReactDOM.createRoot(container);
root.render(
    <React.StrictMode>
        <ErrorBoundary FallbackComponent={ErrorFallbackBoundary} onReset={() => window.location.replace("/")}>
            <App />
        </ErrorBoundary>
    </React.StrictMode>,
);
