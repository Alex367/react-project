import { useNavigate } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import Button from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";

/**
 * The one way back out of a page. It shares the title's row rather than sitting
 * on its own line above it, where a labelled button and the heading stack into
 * one block of text. Round, to match the pill controls these pages already use;
 * the destination is named for assistive tech and on hover.
 */
function BackLink({ to, label, className }: Readonly<{ to: string; label: string; className?: string }>) {
    const navigate = useNavigate();
    const description = `Back to ${label}`;

    return (
        <Button
            isIconOnly
            radius="full"
            variant="secondary"
            aria-label={description}
            title={description}
            className={cx("shrink-0", className)}
            onPress={() => navigate(to)}
        >
            <LuArrowLeft className="h-5 w-5" />
        </Button>
    );
}

export default BackLink;
