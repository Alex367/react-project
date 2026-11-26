import { useState } from "react";
import Properties from "@/config/properties";
import AppModal from "@/components/ui/AppModal";
import { AdvancedMarker, Map as GoogleMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import Button from "@/components/ui/Button";
import { useCartContext } from "@/context/useCartContext";
import { enqueueSnackbar } from "notistack";

function MapModal({
    onClose,
    setAddress,
}: Readonly<{
    onClose: () => void;
    setAddress: (value: string) => void;
}>) {
    const [selectedLocation, setSelectedLocation] = useState(Properties.googleMaps.defaultLocation);
    const { setDeliveryLocation } = useCartContext();
    const geocodingLib = useMapsLibrary("geocoding");

    const handleMapClick = (event: { detail: { latLng: { lat: number; lng: number } | null } }) => {
        if (!event.detail.latLng) return;
        setSelectedLocation({ lat: event.detail.latLng.lat, lng: event.detail.latLng.lng });
    };

    const confirmLocationSelection = async () => {
        if (!geocodingLib) {
            enqueueSnackbar("Map is still loading, try again in a moment", {
                variant: "error",
                autoHideDuration: 1500,
            });
            return;
        }

        setDeliveryLocation(selectedLocation, true);

        try {
            const geocoder = new geocodingLib.Geocoder();

            const response = await geocoder.geocode({
                location: selectedLocation,
            });

            if (response.results && response.results.length > 0) {
                setAddress(response.results[0].formatted_address);
            } else {
                setAddress("");
                enqueueSnackbar("Something went wrong, try again", {
                    variant: "error",
                    autoHideDuration: 1500,
                });
            }
        } catch (error) {
            console.error("Reverse geocoding failed:", error);
            setAddress("");
            enqueueSnackbar("Something went wrong, try again", {
                variant: "error",
                autoHideDuration: 1500,
            });
        }

        onClose?.();
    };

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="3xl"
            title="Select Location"
            footer={
                <>
                    <Button variant="ghost" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button onPress={confirmLocationSelection}>Confirm</Button>
                </>
            }
        >
            <div className="h-[50vh] min-h-[280px] w-full overflow-hidden rounded-medium border border-divider sm:h-[450px]">
                <GoogleMap
                    style={{ width: "100%", height: "100%" }}
                    defaultCenter={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
                    defaultZoom={10}
                    gestureHandling="greedy"
                    onClick={handleMapClick}
                    mapId="map-with-search"
                >
                    <AdvancedMarker position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }} />
                </GoogleMap>
            </div>
        </AppModal>
    );
}

export default MapModal;
