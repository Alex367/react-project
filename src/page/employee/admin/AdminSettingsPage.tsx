import { routes } from "@/config/routes";
import { useEffect, useState } from "react";
import type { GeoLocation } from "@/context/CartContext";
import { Card, CardBody } from "@heroui/react";
import AppModal from "@/components/ui/AppModal";
import AppButton from "@/components/ui/Button";
import { GoogleMapsInputComponent } from "@/components/map/GoogleMapsInputComponent";
import Properties from "@/config/properties";
import * as AdminService from "../../../service/AdminService";
import { GrLocation } from "react-icons/gr";
import { MdOutlineContactSupport, MdOutlineLocationOn } from "react-icons/md";
import { AiOutlineDelete } from "react-icons/ai";
import { cx } from "@/components/ui/cx";
import BackLink from "@/components/backbutton/BackLink";
import AdminSettingsContacts from "../../../components/adminSettings/AdminSettingsContacts";
import Alert from "@/components/ui/Alert";
import { RiRobot2Line } from "react-icons/ri";
import { TbTruckDelivery } from "react-icons/tb";
import AdminSettingsAI from "./AdminSettingsAI";
import AdminSettingsDeliveryTariff from "@/components/adminSettings/AdminSettingsDeliveryTariff";

const SETTINGS_CATEGORIES = [
    {
        key: "location",
        title: "Warehouse Location",
        icon: GrLocation,
    },
    {
        key: "contacts",
        title: "Contacts",
        icon: MdOutlineContactSupport,
    },
    {
        key: "tariff",
        title: "Delivery Tariff",
        icon: TbTruckDelivery,
    },
    {
        key: "aiSection",
        title: "AI",
        icon: RiRobot2Line,
    },
];

function getAddressStatusDescription(addressStatus: string): string {
    if (addressStatus === "set") return "Address is configured and active for delivery calculations.";
    if (addressStatus === "not-set") return "Set a warehouse address for accurate delivery estimates.";
    return "Checking address status…";
}

export default function AdminSettingsPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [showMapModal, setShowMapModal] = useState(false);
    const [warehouseLoc, setWarehouseLoc] = useState<GeoLocation | null>(null);
    const [addressStatus, setAddressStatus] = useState("checking");
    const [selectedTab, setSelectedTab] = useState("location");

    useEffect(() => {
        document.title = "Admin Settings | Equiply";

        const checkWarehouseStatus = async () => {
            try {
                const { data } = await AdminService.checkWarehouseAddress();
                setAddressStatus(data?.addressExists ? "set" : "not-set");
            } catch (e) {
                console.error(e);
                setAddressStatus("not-set");
            }
        };

        checkWarehouseStatus();
    }, []);

    const handleLocationSelected = ({ location }: { location: GeoLocation }) => setWarehouseLoc(location);

    const handleSaveAddress = async () => {
        if (!warehouseLoc) {
            setErrorMsg("Please select a warehouse location");
            return;
        }

        setIsLoading(true);
        setSuccessMsg("");
        setErrorMsg("");

        try {
            const response = await AdminService.setWarehouseAddress({
                latlng: `${warehouseLoc!.lat},${warehouseLoc!.lng}`,
            });

            if (response.httpStatus === 201) {
                setSuccessMsg("Warehouse address updated successfully");
                setAddressStatus("set");
                setShowMapModal(false);
            } else {
                setErrorMsg(response.message || "Failed to update address");
            }
        } catch (e) {
            console.error(e);
            setErrorMsg("An error occurred while saving the address");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAddress = async () => {
        setIsLoading(true);
        setSuccessMsg("");
        setErrorMsg("");

        try {
            const response = await AdminService.deleteWarehouseAddress();

            if (response.httpStatus === "OK" || response.httpStatus === 200) {
                setSuccessMsg("Warehouse address deleted successfully");
                setAddressStatus("not-set");
            } else {
                setErrorMsg(response.message || "Failed to delete address");
            }
        } catch (e) {
            console.error(e);
            setErrorMsg("An error occurred while deleting the address");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-6 md:py-8">
            <div className="mb-6 flex items-center gap-3">
                <BackLink to={routes.employeeAdminDashboard()} label="Dashboard" />
                <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
            </div>

            <div className="max-w-6xl">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    {/* Section picker: scrollable chip rail on phones, sidebar card
                        from md up — the same rail pattern the catalog categories use. */}
                    <nav aria-label="Settings sections" className="md:col-span-1">
                        <ul
                            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
                            md:flex-col md:gap-1 md:overflow-visible md:rounded-large md:border md:border-divider
                            md:bg-content1 md:p-2 md:pb-2 md:shadow-small"
                        >
                            {SETTINGS_CATEGORIES.map((cat) => {
                                const isActive = selectedTab === cat.key;

                                return (
                                    <li key={cat.key} className="shrink-0 md:shrink">
                                        <button
                                            type="button"
                                            aria-current={isActive ? "page" : undefined}
                                            onClick={() => setSelectedTab(cat.key)}
                                            className={cx(
                                                "flex min-h-11 w-full items-center gap-2.5 rounded-full border px-3.5 text-sm",
                                                "transition-colors md:rounded-medium md:px-3",
                                                isActive
                                                    ? "border-divider bg-content2 font-medium text-foreground"
                                                    : "border-transparent text-foreground-500 hover:bg-content2 hover:text-foreground",
                                            )}
                                        >
                                            <cat.icon
                                                aria-hidden
                                                className={cx(
                                                    "h-5 w-5 shrink-0",
                                                    isActive ? "text-foreground" : "text-foreground-400",
                                                )}
                                            />
                                            <span className="whitespace-nowrap md:flex-1 md:text-left">
                                                {cat.title}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Content */}
                    <main className="md:col-span-4">
                        {selectedTab === "location" && (
                            <Card className="shadow-small">
                                <CardBody className="p-6">
                                    <h2 className="mb-3 text-lg font-semibold tracking-tight text-foreground">
                                        Warehouse Location
                                    </h2>

                                    <p className="mb-6 text-sm text-foreground-500">
                                        Set your warehouse location for accurate delivery time and cost calculations.
                                    </p>

                                    <div className="bg-content2 rounded-medium p-5 border border-divider">
                                        <div className="flex flex-col items-start gap-3 sm:flex-row">
                                            <div
                                                className={cx(
                                                    "shrink-0 rounded-full p-2.5",
                                                    addressStatus === "set"
                                                        ? "bg-success-50 text-success-600"
                                                        : "bg-warning-50 text-warning-600",
                                                )}
                                            >
                                                <MdOutlineLocationOn aria-hidden className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-base font-semibold mb-1 text-foreground">
                                                    Warehouse Address
                                                </h3>
                                                <p className="text-sm text-foreground-500 mb-4">
                                                    {getAddressStatusDescription(addressStatus)}
                                                </p>

                                                {/* Full width while stacked: these labels are too long to
                                                    share a narrow row, so they stack as equal blocks. */}
                                                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap [&>*]:w-full sm:[&>*]:w-auto">
                                                    <AppButton
                                                        variant={addressStatus === "set" ? "secondary" : "primary"}
                                                        size="sm"
                                                        onPress={() => {
                                                            setShowMapModal(true);
                                                            setErrorMsg("");
                                                            setSuccessMsg("");
                                                        }}
                                                        startContent={<MdOutlineLocationOn size={16} />}
                                                    >
                                                        {addressStatus === "set" ? "Change Address" : "Set Address"}
                                                    </AppButton>

                                                    {addressStatus === "set" && (
                                                        <AppButton
                                                            variant="danger-soft"
                                                            size="sm"
                                                            isLoading={isLoading}
                                                            onPress={handleDeleteAddress}
                                                            startContent={<AiOutlineDelete size={16} />}
                                                        >
                                                            Delete Address
                                                        </AppButton>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {successMsg && (
                                        <div className="mt-4">
                                            <Alert tone="success">{successMsg}</Alert>
                                        </div>
                                    )}
                                    {errorMsg && (
                                        <div className="mt-4">
                                            <Alert tone="danger">{errorMsg}</Alert>
                                        </div>
                                    )}
                                </CardBody>
                            </Card>
                        )}

                        {selectedTab === "contacts" && <AdminSettingsContacts />}
                        {selectedTab === "tariff" && <AdminSettingsDeliveryTariff />}
                        {selectedTab === "aiSection" && <AdminSettingsAI />}
                    </main>
                </div>
            </div>

            {showMapModal && (
                <AppModal
                    isOpen
                    onClose={() => setShowMapModal(false)}
                    size="2xl"
                    title="Set Warehouse Address"
                    footer={
                        <>
                            <AppButton variant="ghost" onPress={() => setShowMapModal(false)}>
                                Cancel
                            </AppButton>
                            <AppButton isLoading={isLoading} isDisabled={!warehouseLoc} onPress={handleSaveAddress}>
                                Save Address
                            </AppButton>
                        </>
                    }
                >
                    <GoogleMapsInputComponent
                        initialLocation={Properties.delivery.warehouse.bukit}
                        isLocationSelected={false}
                        onLocationSelected={handleLocationSelected}
                    />
                </AppModal>
            )}
        </div>
    );
}
