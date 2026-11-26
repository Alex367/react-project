import { routes } from "@/config/routes";
import { useNavigate } from "react-router-dom";
import Properties from "@/config/properties";

function Logo() {
    const navigate = useNavigate();

    return (
        <button
            type="button"
            onClick={() => navigate(routes.home())}
            aria-label="Go to homepage"
            className="flex min-h-11 items-center"
        >
            <span className="text-xl font-bold tracking-tight text-foreground">{Properties.merchant.name}</span>
        </button>
    );
}

export default Logo;
