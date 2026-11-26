function CreateInstanceItem({ index, number }: Readonly<{ index: number; number: string }>) {
    return (
        <div className="flex items-center justify-between rounded-small border border-default-200 bg-content1 px-2 py-2">
            <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-small bg-content2 text-xs font-semibold text-default-600">
                    {index + 1}
                </span>
                <span className="truncate text-sm font-medium text-default-800">{number}</span>
            </div>
        </div>
    );
}

export default CreateInstanceItem;
