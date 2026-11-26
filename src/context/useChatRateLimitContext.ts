import { useContext } from "react";
import { ChatRateLimitContext } from "./ChatRateLimitContext";

function useChatRateLimitContext() {
    const context = useContext(ChatRateLimitContext);
    if (context === undefined) {
        throw new Error("Error inside ChatRateLimitContext.");
    }
    return context;
}

export { useChatRateLimitContext };
