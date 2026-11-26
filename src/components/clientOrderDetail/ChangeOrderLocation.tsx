import type { OrderLocationProps } from "./orderTypes";
import Properties from "@/config/properties";
import AppModal from "@/components/ui/AppModal";
import AppButton from "@/components/ui/Button";
import RecenterMapControl from "@/components/map/RecenterMapControl";
import { AdvancedMarker, APIProvider, Map as GoogleMap } from "@vis.gl/react-google-maps";
import { useState } from "react";
import { usePatchOrderAddress } from "@/hooks/usePatchOrderAddress";

function ChangeOrderLocation({ onClose, location, orderNumber }: Readonly<OrderLocationProps>) {
    const [selectedLocation, setSelectedLocation] = useState(location);
    const { clientChangeOrderAddress } = usePatchOrderAddress();
    const isLocationChanged = selectedLocation.lat !== location.lat || selectedLocation.lng !== location.lng;

    const handleMapClick = (event: { detail: { latLng: { lat: number; lng: number } | null } }) => {
        if (!event.detail.latLng) return;
        const newLocation = { lat: event.detail.latLng.lat, lng: event.detail.latLng.lng };
        setSelectedLocation(newLocation);
    };

    const confirmLocationSelection = async () => {
        const latlng = `${selectedLocation.lat.toFixed(6)}, ${selectedLocation.lng.toFixed(6)}`;
        clientChangeOrderAddress(
            { orderNumber, latlng },
            {
                onSuccess: async () => {
                    onClose?.();
                },
            },
        );
    };

    function resetLocationSelection() {
        setSelectedLocation(location);
    }

    return (
        <AppModal
            isOpen
            onClose={onClose}
            size="3xl"
            title="Select Location"
            footer={
                <>
                    <AppButton variant="ghost" onPress={onClose}>
                        Cancel
                    </AppButton>
                    <AppButton variant="secondary" isDisabled={!isLocationChanged} onPress={resetLocationSelection}>
                        Reset Location
                    </AppButton>
                    <AppButton isDisabled={!isLocationChanged} onPress={confirmLocationSelection}>
                        Confirm
                    </AppButton>
                </>
            }
        >
            <APIProvider apiKey={Properties.googleMaps.apiKey ?? ""}>
                <div className="relative h-[50vh] min-h-[280px] w-full overflow-hidden rounded-medium border border-divider sm:h-[450px]">
                    <GoogleMap
                        style={{ width: "100%", height: "100%" }}
                        defaultCenter={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
                        defaultZoom={10}
                        gestureHandling="greedy"
                        onClick={handleMapClick}
                        mapId="map-with-search"
                    >
                        <AdvancedMarker position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }} />
                        <RecenterMapControl
                            location={selectedLocation}
                            zoom={10}
                            label="Recenter map on selected location"
                        />
                    </GoogleMap>
                </div>
            </APIProvider>
        </AppModal>
    );
}

export default ChangeOrderLocation;
