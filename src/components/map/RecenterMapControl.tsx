import type { GeoLocation } from "@/context/CartContext";
import { ControlPosition, MapControl, useMap } from "@vis.gl/react-google-maps";
import { PiCrosshairLight } from "react-icons/pi";
import Button from "@/components/ui/Button";

/**
 * "Find me" control: pans the map back to the point the order is pinned to after
 * the user has scrolled away.
 *
 * Mounted through MapControl rather than as an absolutely positioned overlay, so
 * the Maps API lays it out in its own control stack. An overlay has to guess a
 * bottom offset and lands on top of the zoom buttons whenever that guess is off.
 */
function RecenterMapControl({
    location,
    zoom = 13,
    label,
}: Readonly<{ location: GeoLocation; zoom?: number; label: string }>) {
    const map = useMap();

    if (!map || !location) return null;

    const handleRecenter = () => {
        map.panTo(location);
        map.setZoom(zoom);
    };

    return (
        <MapControl position={ControlPosition.RIGHT_BOTTOM}>
            <div className="mb-2 mr-2 flex flex-col items-end gap-1">
                <span className="whitespace-nowrap rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white">
                    Find me
                </span>
                <Button
                    isIconOnly
                    variant="secondary"
                    className="shadow-medium"
                    onPress={handleRecenter}
                    aria-label={label}
                >
                    <PiCrosshairLight size={24} className="text-foreground-600" />
                </Button>
            </div>
        </MapControl>
    );
}

export default RecenterMapControl;
