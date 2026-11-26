import type { ReactNode } from "react";

function MiddleMenu({ children }: Readonly<{ children: ReactNode }>) {
    return <div className="flex w-full flex-row items-center justify-center gap-2 sm:w-auto sm:gap-3">{children}</div>;
}

export default MiddleMenu;
