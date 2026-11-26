import type { GeoLocation } from "@/context/CartContext";
import Properties from "@/config/properties";
import { AdvancedMarker, APIProvider, Map as GoogleMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import AppButton from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import CardActions from "@/components/ui/CardActions";
import RecenterMapControl from "@/components/map/RecenterMapControl";
import { useEffect, useState } from "react";
import { enqueueSnackbar } from "notistack";
import ChangeOrderLocation from "./ChangeOrderLocation";
import { ORDER_STATUS } from "@/util/GlobalVariables";
import SectionLabel from "@/components/ui/SectionLabel";

function parseLatLng(raw: string | null | undefined) {
    if (!raw) return null;
    const [lat, lng] = raw.split(",").map((v: string) => Number.parseFloat(v.trim()));
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return { lat, lng };
}

function AddressResolver({
    location,
    onAddressChange,
}: Readonly<{
    location: GeoLocation;
    onAddressChange: (address: string) => void;
}>) {
    const geocodingLibrary = useMapsLibrary("geocoding");

    useEffect(() => {
        if (!location || !geocodingLibrary) {
            return;
        }

        let cancelled = false;

        async function reverseGeocode() {
            try {
                const geocoder = new geocodingLibrary!.Geocoder();

                const response = await geocoder.geocode({
                    location,
                });

                if (cancelled) return;

                const address = response.results?.[0]?.formatted_address ?? null;
                onAddressChange(address);

                if (!address) {
                    enqueueSnackbar("Something went wrong, try again", {
                        variant: "error",
                        autoHideDuration: 1500,
                    });
                }
            } catch (error) {
                if (cancelled) return;

                console.error("Reverse geocoding failed:", error);
                onAddressChange("");

                enqueueSnackbar("Something went wrong, try again", {
                    variant: "error",
                    autoHideDuration: 1500,
                });
            }
        }

        reverseGeocode();

        return () => {
            cancelled = true;
        };
    }, [location, geocodingLibrary, onAddressChange]);

    return null;
}

function ClientOrderLocation({
    latlng,
    orderNumber,
    status,
    orderStartDate,
}: Readonly<{
    latlng: string;
    orderNumber: string;
    status: string;
    orderStartDate: string;
}>) {
    const location = parseLatLng(latlng);
    const [deliveryLocation, setDeliveryLocation] = useState<string>("");
    const [changeLocation, setChangeLocation] = useState(false);

    function checkIsNotFreezePeriod() {
        const formattedStatus = status?.toUpperCase() || "";
        if (formattedStatus === ORDER_STATUS.PLACED) {
            const now = new Date();
            const startDateValue = new Date(orderStartDate);
            const hoursUntilStart = (startDateValue.getTime() - now.getTime()) / (1000 * 60 * 60);

            return hoursUntilStart > Properties.business.reservation.orderLockHours;
        }
        return false;
    }

    return (
        <>
            <Card className="flex flex-col gap-4 p-6 sm:p-8">
                <div className="flex flex-col items-start">
                    <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">Delivery Location</h2>
                    <SectionLabel className="mb-2">Selected location</SectionLabel>
                    <p className="text-sm font-medium text-foreground-600">{deliveryLocation}</p>
                </div>

                <div className="relative h-[320px] w-full overflow-hidden rounded-medium border border-divider sm:h-[480px]">
                    {location ? (
                        <APIProvider apiKey={Properties.googleMaps.apiKey ?? ""}>
                            <AddressResolver location={location!} onAddressChange={setDeliveryLocation} />

                            <GoogleMap
                                style={{ width: "100%", height: "100%" }}
                                defaultCenter={location}
                                defaultZoom={13}
                                gestureHandling="greedy"
                                mapId="order-location-map"
                            >
                                <AdvancedMarker position={location} />
                                <RecenterMapControl location={location!} label="Recenter map on delivery location" />
                            </GoogleMap>
                        </APIProvider>
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-content2 text-sm text-foreground-400">
                            No location provided
                        </div>
                    )}
                </div>

                {status.toUpperCase() === ORDER_STATUS.PLACED && checkIsNotFreezePeriod() && (
                    // mt-2 on top of the card's gap-4 matches the 24px the rental
                    // details card puts above its own action row.
                    <CardActions className="mt-2">
                        <AppButton
                            variant="secondary"
                            size="sm"
                            onPress={() => {
                                setChangeLocation(true);
                            }}
                        >
                            Change Location
                        </AppButton>
                    </CardActions>
                )}
            </Card>
            {changeLocation && (
                <ChangeOrderLocation
                    onClose={() => setChangeLocation((prev) => !prev)}
                    location={location!}
                    orderNumber={orderNumber}
                />
            )}
        </>
    );
}

export default ClientOrderLocation;
