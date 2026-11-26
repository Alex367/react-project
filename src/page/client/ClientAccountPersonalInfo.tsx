import type * as api from "@/api/shared/schema";
import Card from "@/components/ui/Card";
import SectionLabel from "@/components/ui/SectionLabel";

function ClientAccountPersonalInfo({ clientInfo }: Readonly<{ clientInfo?: api.ClientResponseDto }>) {
    return (
        <Card className="p-6 sm:p-8">
            <h2 className="mb-6 text-lg font-semibold tracking-tight text-foreground">Personal Information</h2>

            {clientInfo ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {[
                        { label: "Full Name", value: `${clientInfo.firstName} ${clientInfo.lastName}` },
                        { label: "Email", value: clientInfo.email },
                        { label: "Phone Number", value: clientInfo.phoneNumber || "Not provided" },
                    ].map((field) => (
                        <div key={field.label} className="space-y-1">
                            <SectionLabel>{field.label}</SectionLabel>
                            <p className="text-sm font-medium text-foreground">{field.value}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-foreground-400">Loading your personal information...</p>
            )}
        </Card>
    );
}

export default ClientAccountPersonalInfo;
