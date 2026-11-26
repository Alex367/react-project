import { FaFileSignature, FaMapPin, FaShieldAlt, FaTruck } from "react-icons/fa";
import SupportConditions from "./SupportConditions";

const conditions = [
    {
        title: "Delivery and Setup",
        icon: FaTruck,
        items: [
            "We deliver and install your equipment the next day",
            "The evening before, we will send an estimated arrival time",
            "The courier will text the exact time before leaving the previous location",
            "Need express delivery or a specific time? We can arrange it for an extra fee",
        ],
    },
    {
        title: "Signing and Payment",
        icon: FaFileSignature,
        items: [
            "No prepayment before installation and checking",
            "Payment (cash or bank transfer) is made after setup",
            "We need your original valid passport for documentation",
            "Important: Rental and delivery fees are non-refundable",
        ],
    },
    {
        title: "Security Deposit",
        icon: FaShieldAlt,
        items: [
            "The deposit equals one month's rent and is returned at pick-up",
            "We refund it if there are no serious damages or loss",
            "We don't penalize for minor scratches or normal wear",
            "If major damage occurs (e.g., dropped, water damage) - we deduct only the repair cost (no markups)",
            "The deposit helps us keep rental prices lower",
        ],
    },
    {
        title: "Relocation and Pick-Up",
        icon: FaMapPin,
        items: [
            "Please inform us of any change of location on the same day, before moving",
            "Need help relocating? We can arrange it for an extra fee",
            "Pick-up requests require at least one day's notice. Sunday - closed",
            "Urgent pick-up or specific timing? We can arrange it for an extra fee",
        ],
    },
];

function RentalConditions() {
    return (
        <>
            <div className="mb-4 flex items-center justify-between">
                <h2 className="mb-4 text-2xl font-semibold tracking-tight">Rental Conditions</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {conditions.map((item) => (
                    <SupportConditions key={item.title} condition={item} />
                ))}
            </div>
        </>
    );
}

export default RentalConditions;
