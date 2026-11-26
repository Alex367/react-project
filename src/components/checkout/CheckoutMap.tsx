import { useState } from "react";
import MapModal from "./MapModal";
import Button from "@/components/ui/Button";
import CheckoutMapBackground from "./CheckoutMapBackground";
import { FaMapPin } from "react-icons/fa";
import { IoTrashOutline } from "react-icons/io5";

export default function CheckoutMap({
    address,
    setAddress,
}: Readonly<{
    address: string;
    setAddress: (value: string) => void;
}>) {
    const [isMapModalOpen, setIsMapModalOpen] = useState(false);

    return (
        <>
            <div>
                <CheckoutMapBackground address={address} />
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center sm:gap-3">
                    <Button
                        variant={address ? "secondary" : "primary"}
                        onPress={() => {
                            setIsMapModalOpen(true);
                        }}
                        startContent={<FaMapPin className="h-4 w-4" />}
                    >
                        {address ? "Change location" : "Select on map"}
                    </Button>
                    <Button
                        variant="ghost"
                        isDisabled={!address}
                        onPress={() => setAddress("")}
                        startContent={<IoTrashOutline className="h-4 w-4" />}
                    >
                        Clear
                    </Button>
                </div>
            </div>

            {isMapModalOpen && <MapModal onClose={() => setIsMapModalOpen((prev) => !prev)} setAddress={setAddress} />}
        </>
    );
}
