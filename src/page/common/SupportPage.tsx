import Layout from "@/components/layout/Layout";
import ContactUs from "@/components/footer/ContactUs";
import RentalConditions from "@/components/footer/RentalConditions";
import SupportChatWidget from "@/components/footer/SupportChatWidget";

function SupportPage() {
    return (
        <Layout>
            {/* The footer band is thin now, so the page has to bring its own
                closing space; it used to lean on the footer's old padding. */}
            <div className="container mx-auto px-4 py-8 md:pb-12">
                <div className="mb-10 text-center">
                    <h1 className="mb-4 text-3xl font-semibold tracking-tight md:text-4xl">Contacts and Conditions</h1>
                    <p className="mx-auto mt-4 max-w-2xl text-base text-foreground-500">
                        Get in touch through your favorite channel and review our rental conditions below
                    </p>
                </div>

                <ContactUs />
                <RentalConditions />

                <SupportChatWidget />
            </div>
        </Layout>
    );
}

export default SupportPage;
