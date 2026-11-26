import { PiEyeLight, PiEyeSlashLight } from "react-icons/pi";

function ShowPasswordButton({
    toggleVisibility,
    isVisible,
}: Readonly<{
    toggleVisibility: () => void;
    isVisible: boolean;
}>) {
    return (
        <button
            type="button"
            onClick={toggleVisibility}
            aria-label={isVisible ? "Hide password" : "Show password"}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center
            rounded-medium text-foreground-400 transition-colors hover:text-foreground"
        >
            {isVisible ? <PiEyeSlashLight size={18} /> : <PiEyeLight size={18} />}
        </button>
    );
}

export default ShowPasswordButton;
