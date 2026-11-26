import type { ModalProps } from "@heroui/react";
import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader } from "@heroui/react";
import type { ReactNode } from "react";
import { cx } from "./cx";

export interface AppModalProps extends Omit<ModalProps, "children" | "title"> {
    title?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode;
}

export default function AppModal({ title, footer, children, classNames, ...props }: Readonly<AppModalProps>) {
    return (
        <Modal
            placement="auto"
            scrollBehavior="inside"
            backdrop="opaque"
            {...props}
            classNames={{
                ...classNames,
                wrapper: cx("max-sm:h-dvh sm:top-vv", classNames?.wrapper),
                backdrop: cx("bg-black/50 backdrop-blur-sm", classNames?.backdrop),
                base: cx(
                    "mx-0 my-0 rounded-b-none sm:mx-6 sm:my-16 sm:rounded-b-large shadow-large sm:short:my-4",
                    "max-h-vv-safe sm:max-h-[calc(100%-8rem)]",
                    "sm:short:max-h-[calc(100%-2rem)]",
                    classNames?.base,
                ),
                header: cx("border-b border-divider text-lg font-semibold", classNames?.header),
                closeButton: cx("top-3 end-3 text-xl text-foreground-500 hover:bg-content2", classNames?.closeButton),
                footer: cx("border-t border-divider", classNames?.footer),
            }}
        >
            <ModalContent>
                {() => (
                    <>
                        {title && <ModalHeader>{title}</ModalHeader>}
                        <ModalBody className={cx("py-5", !footer && "kb-dodge max-sm:pb-kb-5 max-sm:scroll-pb-kb-5")}>
                            {children}
                        </ModalBody>
                        {footer && <ModalFooter className="kb-dodge max-sm:pb-kb-4">{footer}</ModalFooter>}
                    </>
                )}
            </ModalContent>
        </Modal>
    );
}
