import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import Properties from "@/config/properties";

// Stays a raw HeroUI Button: the trigger matches its child against HeroUI's
// own Button by reference, and a wrapper silently loses the onPress contract.

const disableLocationSelection = false;

// The only location served for now; grows into a real list when more open up.
const availableLocations = [Properties.location];

function LocationSelector() {
    const activeLocation = Properties.location;

    return (
        <div className="flex-1 sm:flex-none">
            {disableLocationSelection ? (
                <span className="text-sm text-foreground-400 cursor-not-allowed">Where: {activeLocation.name}</span>
            ) : (
                <Dropdown>
                    <DropdownTrigger>
                        <Button
                            variant="flat"
                            className="h-11 w-full rounded-full border border-default-200 bg-content1 px-4 text-sm
                            text-foreground-500 shadow-small transition-shadow hover:shadow-medium sm:w-auto"
                            disableAnimation
                        >
                            Where: <span className="font-medium text-foreground">{activeLocation.name}</span>
                        </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                        aria-label="Available locations"
                        selectedKeys={new Set([activeLocation.name])}
                        selectionMode="single"
                    >
                        {availableLocations.map((loc) => (
                            <DropdownItem key={loc.name}>{loc.fullName}</DropdownItem>
                        ))}
                    </DropdownMenu>
                </Dropdown>
            )}
        </div>
    );
}

export default LocationSelector;
