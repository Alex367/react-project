import type { ContactsFormValues } from "./contactsForm";
import { CONTACT_PLATFORMS } from "./contactsForm";
import { Card, CardBody, Spinner } from "@heroui/react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useSupportInfo } from "@/hooks/useSupportInfo";
import AdminSettingsContactsItem from "./AdminSettingsContactsItem";
import { useForm } from "react-hook-form";
import { useEffect } from "react";
import { MdContactSupport } from "react-icons/md";
import { useUpdateContacts } from "@/hooks/useUpdateContacts";

function AdminSettingsContacts() {
    const { isPending: isLoading, supportData, isError } = useSupportInfo();
    const { updateContactsData } = useUpdateContacts();

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isDirty },
    } = useForm({
        mode: "onChange",
        shouldFocusError: true,
        defaultValues: {
            whatsapp: { phone: "" },
            telegramChannel: { username: "" },
            telegramSupport: { username: "" },
            instagram: { username: "" },
        },
    });

    useEffect(() => {
        if (supportData) {
            reset({
                whatsapp: {
                    phone: supportData.whatsapp?.phone || "",
                },
                telegramChannel: {
                    username: supportData.telegramChannel?.username || "",
                },
                telegramSupport: {
                    username: supportData.telegramSupport?.username || "",
                },
                instagram: {
                    username: supportData.instagram?.username || "",
                },
            });
        }
    }, [supportData, reset]);

    function updateHandler(data: ContactsFormValues) {
        updateContactsData({
            whatsappPhone: data.whatsapp.phone,
            telegramChannel: data.telegramChannel.username,
            telegramSupport: data.telegramSupport.username,
            instagramUsername: data.instagram.username,
        });
    }

    if (isLoading) {
        return (
            <Card className="shadow-small border border-divider">
                <CardBody className="h-96 flex items-center justify-center">
                    <Spinner color="primary" size="md" label="Loading contacts..." />
                </CardBody>
            </Card>
        );
    }

    return (
        <Card className="shadow-small border border-divider overflow-hidden">
            <div className="px-6 py-5 border-b border-divider bg-content2">
                <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-medium bg-content3 text-foreground shrink-0">
                        <MdContactSupport className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold">Contacts</h2>
                        <p className="text-xs tracking-wider text-default-500">
                            Public contact channels shown across GromRent
                        </p>
                    </div>
                </div>
            </div>

            <CardBody className="p-6">
                {isError ? (
                    <div className="rounded-medium border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-700">
                        Failed to fetch contacts. Please try again later.
                    </div>
                ) : (
                    <form onSubmit={handleSubmit(updateHandler)} className="flex flex-col gap-5">
                        {!supportData && (
                            <Alert tone="warning" title="Contacts are not configured yet">
                                Fill in all four channels and save — that first save creates them.
                            </Alert>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {CONTACT_PLATFORMS.map((platform) => (
                                <AdminSettingsContactsItem
                                    key={platform}
                                    platform={platform}
                                    register={register}
                                    control={control}
                                    errors={errors}
                                />
                            ))}
                        </div>

                        <div className="flex items-center justify-center gap-3 pt-4 mt-2 border-t border-divider md:justify-start">
                            <Button type="submit" isDisabled={!isDirty} className="px-8">
                                Save changes
                            </Button>
                        </div>
                    </form>
                )}
            </CardBody>
        </Card>
    );
}

export default AdminSettingsContacts;
