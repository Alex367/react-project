import React, { useCallback, useEffect, useState } from "react";
import AppModal from "@/components/ui/AppModal";
import AppButton from "@/components/ui/Button";
import type { MapMouseEvent } from "@vis.gl/react-google-maps";
import { AdvancedMarker, APIProvider, Map as GoogleMap, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import Properties from "@/config/properties";

interface PlaceSelection {
    location: { lat: number; lng: number };
    address: string;
}

interface GoogleMapsInputProps {
    initialLocation?: { lat: number; lng: number };
    isLocationSelected?: boolean;
    apiKey?: string;
    onLocationSelected: (selection: { location: { lat: number; lng: number } }) => void;
    modalTitle?: string;
    buttonText?: string;
    selectedButtonText?: string;
    promptText?: string;
    promptDescription?: string;
    selectedText?: string;
    selectedDescription?: string;
}

const MapSearchBox = ({ onPlaceSelected }: Readonly<{ onPlaceSelected: (place: PlaceSelection) => void }>) => {
    const map = useMap();
    const placesLibrary = useMapsLibrary("places");
    const searchBoxRef = React.useRef<HTMLInputElement>(null);

    useEffect(() => {
        const input = searchBoxRef.current;
        if (!map || !placesLibrary || !input) return;

        // Arrow keys must navigate the suggestions dropdown, not move the caret.
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
            }
        };

        let searchBox: google.maps.places.Autocomplete;
        try {
            searchBox = new placesLibrary.Autocomplete(input, { types: ["geocode"] });
        } catch (error) {
            console.error("Error initializing Places Autocomplete:", error);
            return;
        }

        input.addEventListener("keydown", onKeyDown);

        searchBox.addListener("place_changed", () => {
            const place = searchBox.getPlace();

            if (!place.geometry?.location) {
                console.error("Returned place contains no geometry");
                return;
            }

            const location = {
                lat: place.geometry.location.lat(),
                lng: place.geometry.location.lng(),
            };

            map.panTo(location);

            onPlaceSelected({
                location,
                address: place.formatted_address || "",
            });
        });

        return () => {
            input.removeEventListener("keydown", onKeyDown);
            google.maps.event.clearInstanceListeners(searchBox);
        };
    }, [map, placesLibrary, onPlaceSelected]);

    return (
        <input
            ref={searchBoxRef}
            type="text"
            placeholder="Search address"
            aria-label="Search address"
            className="w-full rounded-medium border border-divider px-3 py-2 text-base focus:outline-none focus:border-primary sm:text-sm"
        />
    );
};

export const GoogleMapsInputComponent = ({
    initialLocation = Properties.googleMaps.defaultLocation,
    isLocationSelected = false,
    apiKey = Properties.googleMaps.apiKey,
    onLocationSelected,
    modalTitle = "Select Location",
    buttonText = "Select Location",
    selectedButtonText = "Change Location",
    promptText = "Please select a location",
    promptDescription = "Click the button below to choose a location on the map.",
    selectedText = "Location selected",
    selectedDescription = "The location has been set successfully",
}: Readonly<GoogleMapsInputProps>) => {
    const [isMapModalOpen, setIsMapModalOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState(initialLocation);
    const [hasSelection, setHasSelection] = useState(isLocationSelected);

    const handleMapClick = (event: MapMouseEvent) => {
        if (!event.detail.latLng) return;
        setSelectedLocation({ lat: event.detail.latLng.lat, lng: event.detail.latLng.lng });
    };

    // Stable identity so MapSearchBox does not re-create the Autocomplete on every render.
    const handlePlaceSelected = useCallback(({ location }: PlaceSelection) => {
        setSelectedLocation(location);
    }, []);

    const confirmLocationSelection = () => {
        setHasSelection(true);
        onLocationSelected({
            location: selectedLocation,
        });
        setIsMapModalOpen(false);
    };

    return (
        <>
            <div className="flex flex-col gap-2">
                {hasSelection ? (
                    <div className="w-full mb-1">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="p-2 rounded-full bg-success-50">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-success-700"
                                >
                                    <path d="M20 6 9 17l-5-5" />
                                </svg>
                            </div>
                            <span className="text-success font-medium">{selectedText}</span>
                        </div>
                        <div className="p-3 rounded-medium border border-default-200 bg-content2 mb-1">
                            <div className="flex items-start gap-2">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="mt-1 text-primary"
                                >
                                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                    <circle cx="12" cy="10" r="3" />
                                </svg>
                                <div>
                                    <p className="text-sm font-medium">Location is set</p>
                                    <p className="text-xs text-foreground-500">{selectedDescription}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="w-full mb-1">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="p-2 rounded-full bg-warning-50">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-warning-700"
                                >
                                    <path d="M12 9v4" />
                                    <path d="M12 17h.01" />
                                    <path d="M5.17 7.012a6.005 6.005 0 0 1 8.662-2.94 6 6 0 0 1 2.17 8.208l-3.867 6.012a1 1 0 0 1-1.677.041L6.34 12.017a6.004 6.004 0 0 1-1.17-5.005Z" />
                                </svg>
                            </div>
                            <span className="font-medium text-warning-700">{promptText}</span>
                        </div>
                        <p className="text-sm text-foreground-500 mb-1">{promptDescription}</p>
                    </div>
                )}

                <div className="flex justify-center mt-1">
                    <AppButton
                        variant="secondary"
                        onPress={() => setIsMapModalOpen(true)}
                        className="w-full"
                        startContent={
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                {hasSelection ? (
                                    <>
                                        <path d="m3 3 7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                                        <path d="m13 13 6 6" />
                                    </>
                                ) : (
                                    <>
                                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                                        <circle cx="12" cy="10" r="3" />
                                    </>
                                )}
                            </svg>
                        }
                    >
                        {hasSelection ? selectedButtonText : buttonText}
                    </AppButton>
                </div>
            </div>

            {isMapModalOpen && (
                <AppModal
                    isOpen
                    onClose={() => setIsMapModalOpen(false)}
                    size="3xl"
                    title={modalTitle}
                    footer={
                        <>
                            <AppButton variant="ghost" onPress={() => setIsMapModalOpen(false)}>
                                Cancel
                            </AppButton>
                            <AppButton onPress={confirmLocationSelection}>Confirm</AppButton>
                        </>
                    }
                >
                    <APIProvider apiKey={apiKey ?? ""}>
                        <MapSearchBox onPlaceSelected={handlePlaceSelected} />
                        <div className="mt-3 h-[50vh] min-h-[280px] w-full overflow-hidden rounded-medium border border-divider sm:h-[450px]">
                            <GoogleMap
                                style={{ width: "100%", height: "100%" }}
                                defaultCenter={{ lat: selectedLocation.lat, lng: selectedLocation.lng }}
                                defaultZoom={10}
                                gestureHandling={"greedy"}
                                onClick={handleMapClick}
                                mapId="map-with-search"
                            >
                                <AdvancedMarker position={{ lat: selectedLocation.lat, lng: selectedLocation.lng }} />
                            </GoogleMap>
                        </div>
                    </APIProvider>
                </AppModal>
            )}
        </>
    );
};
