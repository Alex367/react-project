import { Link } from "@heroui/react";
import { RiInstagramFill } from "react-icons/ri";
import { IoLogoWhatsapp } from "react-icons/io";
import { FaTelegram } from "react-icons/fa6";
import type { IconType } from "react-icons";

interface Social {
    label: string;
    color: string;
    icon: IconType | null;
}

function getSocial(value: string): Social {
    const res: Social = { label: "", color: "", icon: null };

    switch (value) {
        case "whatsapp":
            res.label = "WhatsApp";
            res.color = "success";
            res.icon = IoLogoWhatsapp;
            break;
        case "telegramChannel":
            res.label = "Telegram Channel";
            res.color = "primary";
            res.icon = FaTelegram;
            break;
        case "telegramSupport":
            res.label = "Telegram Support";
            res.color = "primary";
            res.icon = FaTelegram;
            break;
        case "instagram":
            res.label = "Instagram";
            res.color = "secondary";
            res.icon = RiInstagramFill;
            break;
        default:
            break;
    }

    return res;
}

/** Channel-specific icon tint; falls back to the neutral surface. */
function iconTint(platform: string): string {
    switch (platform) {
        case "whatsapp":
            return "bg-success-50 text-success-600";
        case "telegramChannel":
        case "telegramSupport":
            return "bg-info-50 text-info-600";
        case "instagram":
            return "bg-danger-50 text-danger-600";
        default:
            return "bg-content2 text-foreground-500";
    }
}

function SupportPageItem({
    platform,
    contact,
}: Readonly<{
    platform: string;
    contact: { url?: string; username?: string; phone?: string };
}>) {
    const social = getSocial(platform);
    const Icon = social.icon;

    return (
        <Link
            href={contact.url}
            isExternal
            className="block w-full rounded-large px-6 py-6 transition hover:-translate-y-0.5 hover:bg-content2"
        >
            <div className="flex items-center gap-3">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-medium ${iconTint(platform)}`}
                >
                    {Icon && <Icon className="h-5 w-5" />}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">{social.label}</p>
                    <p className="text-sm text-foreground-500">{contact.phone ?? contact.username}</p>
                </div>
            </div>
        </Link>
    );
}

export default SupportPageItem;
