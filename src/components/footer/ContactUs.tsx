import type { ReactNode } from "react";
import { Divider, Spinner } from "@heroui/react";
import Card from "@/components/ui/Card";
import { useSupportInfo } from "@/hooks/useSupportInfo";
import SupportPageItem from "./SupportPageItem";
import { FaClock } from "react-icons/fa";

const NOTICE_CLASS = "p-6 text-center text-sm text-foreground-500 md:text-left";

function ContactUs() {
    const { isPending: isLoading, supportData, isError } = useSupportInfo();

    let channels: ReactNode;
    if (isError) {
        channels = <div className={NOTICE_CLASS}>Error to fetch contacts. Please try later...</div>;
    } else if (!supportData) {
        // 204 from the API: an admin has not published any channel yet.
        channels = <div className={NOTICE_CLASS}>Contact channels are not published yet.</div>;
    } else {
        channels = Object.entries(supportData).map(([platform, contact]) => (
            <SupportPageItem key={platform} platform={platform} contact={contact} />
        ));
    }

    return (
        <>
            {isLoading ? (
                <div className="h-80 flex items-center justify-center">
                    <Spinner color="primary" size="md" label="Loading contacts..." />
                </div>
            ) : (
                <>
                    <h2 className="mb-4 text-2xl font-semibold tracking-tight">Contact us</h2>
                    <Card className="mb-10">
                        <div className="hidden px-6 pb-3 pt-6 md:block">
                            <div className="flex items-center gap-3 rounded-medium">
                                <div className="flex h-10 w-10 items-center justify-center rounded-medium bg-content2 text-foreground">
                                    <FaClock className="h-5 w-5" />
                                </div>

                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-foreground">
                                        We reply within a few minutes
                                    </span>
                                    <span className="text-sm text-foreground-500">
                                        Quick support on WhatsApp, Telegram, and Instagram
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Divider className="mx-auto mb-2 hidden w-[calc(100%-2rem)] md:block" />
                        <div className="mb-0 p-0 sm:mb-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5">{channels}</div>
                        </div>
                    </Card>
                </>
            )}
        </>
    );
}

export default ContactUs;
