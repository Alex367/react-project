import SectionLabel from "@/components/ui/SectionLabel";

function ItemFormSectionHeader({
    title,
    action,
    dotColor = "bg-primary",
}: Readonly<{
    title: string;
    action?: string;
    dotColor?: string;
}>) {
    return (
        <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
                <span className={`inline-block h-1.5 w-1.5 rounded-full ${dotColor}`} />
                <SectionLabel as="h4">{title}</SectionLabel>
            </div>
            {action}
        </div>
    );
}

export default ItemFormSectionHeader;
