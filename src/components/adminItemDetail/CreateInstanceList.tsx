import CreateInstanceItem from "./CreateInstanceItem";

function CreateInstanceList({ savedItems }: Readonly<{ savedItems: string[] }>) {
    return (
        <div>
            <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <h3 className="input-field-label">Created instances</h3>
                    <span className="rounded-full bg-default-100 px-2 py-0.5 text-xs font-medium tabular-nums text-foreground">
                        {savedItems.length}
                    </span>
                </div>
            </div>
            <div className="h-[220px] overflow-y-auto rounded-medium border border-default-200 bg-default-50 p-1.5">
                {savedItems.length === 0 ? (
                    <div className="flex h-full items-center justify-center px-4 text-center text-xs text-default-500">
                        No serial numbers saved yet.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {savedItems.map((sn: string, index: number) => (
                            <CreateInstanceItem key={sn} index={index} number={sn} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default CreateInstanceList;
