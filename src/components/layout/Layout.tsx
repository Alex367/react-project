import type { ReactNode } from "react";
import Footer from "../footer/Footer";
import NavBar from "../searchbar/NavBar";

function Layout({
    children,
    displayFooter = true,
    className = "",
}: Readonly<{
    children: ReactNode;
    displayFooter?: boolean;
    className?: string;
}>) {
    return (
        <div className={className}>
            <NavBar />
            <div>{children}</div>
            {displayFooter && <Footer />}
        </div>
    );
}

export default Layout;
