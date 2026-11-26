import StatusPage from "./StatusPage";

const ErrorPage = () => (
    <StatusPage
        tone="danger"
        code="Error"
        title="Something went wrong"
        description="We hit an unexpected issue on our side. Please try again in a moment."
    />
);

export default ErrorPage;
