import PreReserveTimer from "../cart/PreReserveTimer";

function CheckoutHeader() {
    return (
        <div className="order-1 space-y-6 lg:row-span-1 lg:order-2">
            <PreReserveTimer />
        </div>
    );
}

export default CheckoutHeader;
