import StatusPage from "./StatusPage";

const NotFound = () => (
    <StatusPage
        tone="neutral"
        code="404"
        title="Page not found"
        description="The page you are looking for doesn't exist or has been moved."
    />
);

export default NotFound;
