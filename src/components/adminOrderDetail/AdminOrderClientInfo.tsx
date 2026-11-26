import type { ReactNode } from "react";
import { useGetClientInfo } from "@/hooks/useGetClientInfo";
import Button from "@/components/ui/Button";
import SectionLabel from "@/components/ui/SectionLabel";
import Skeleton from "@/components/ui/Skeleton";

/** Who to call about the order. It sits inside the details card, so its loading and error states stay inline. */
function AdminOrderClientInfo({
    clientId,
}: Readonly<{
    clientId: string;
}>) {
    const { adminClientData: client, isError, isPending, refetch } = useGetClientInfo({ clientId });

    let content: ReactNode;
    if (isPending) {
        content = (
            <output aria-label="Loading client information" className="block space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-56" />
                <Skeleton className="h-4 w-32" />
            </output>
        );
    } else if (isError || !client) {
        content = (
            <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-foreground-500">We couldn&apos;t load client information.</p>
                <Button size="sm" variant="secondary" onPress={() => refetch()}>
                    Try again
                </Button>
            </div>
        );
    } else {
        content = (
            <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                    {client.firstName} {client.lastName}
                </p>
                <p className="break-words text-sm text-foreground-600">{client.email}</p>
                {client.phoneNumber && <p className="text-sm tabular-nums text-foreground-600">{client.phoneNumber}</p>}
            </div>
        );
    }

    return (
        <section>
            <SectionLabel as="h3" className="mb-2">
                Client
            </SectionLabel>
            {content}
        </section>
    );
}

export default AdminOrderClientInfo;
