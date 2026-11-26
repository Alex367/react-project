import { usePreReserveState } from "@/context/usePreReserveState";
import GlobalPreReserveWarningModal from "./GlobalPreReserveWarningModal";

function GlobalPreReserveWarning() {
    const { isWarningOpen, setIsWarningOpen } = usePreReserveState();

    return <>{isWarningOpen && <GlobalPreReserveWarningModal onClose={() => setIsWarningOpen((prev) => !prev)} />}</>;
}

export default GlobalPreReserveWarning;
