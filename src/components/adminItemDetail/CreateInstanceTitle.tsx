import { FiPackage } from "react-icons/fi";
import SectionLabel from "@/components/ui/SectionLabel";

function CreateInstanceTitle({ itemName }: Readonly<{ itemName: string }>) {
    return (
        <div className="flex items-center gap-3 rounded-medium border border-default-200 bg-default-50 px-4 py-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-small bg-primary/10 text-primary">
                <FiPackage size={18} />
            </div>
            <div className="flex flex-col">
                <SectionLabel as="span">Item</SectionLabel>
                <span className="text-sm font-medium text-foreground">{itemName || "—"}</span>
            </div>
        </div>
    );
}

export default CreateInstanceTitle;
