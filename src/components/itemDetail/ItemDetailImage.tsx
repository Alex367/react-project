import { AnimatePresence, motion } from "framer-motion";
import CommonUtils from "@/util/CommonUtils";
import { useEffect, useRef, useState } from "react";
import Card from "@/components/ui/Card";
import { cx } from "@/components/ui/cx";
import { PiImageLight } from "react-icons/pi";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";

function GalleryArrow({
    direction,
    onClick,
}: Readonly<{
    direction: "prev" | "next";
    onClick: () => void;
}>) {
    const isPrev = direction === "prev";

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={isPrev ? "Previous image" : "Next image"}
            className={cx(
                "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full",
                "border border-divider bg-content1/90 text-foreground shadow-small backdrop-blur-sm",
                "transition-colors hover:border-default-400 hover:bg-content1",
                isPrev ? "left-2" : "right-2",
            )}
        >
            {isPrev ? (
                <HiOutlineChevronLeft aria-hidden className="h-5 w-5" />
            ) : (
                <HiOutlineChevronRight aria-hidden className="h-5 w-5" />
            )}
        </button>
    );
}

function ItemDetailImage({ itemName, itemFiles }: Readonly<{ itemName: string; itemFiles?: string[] | null }>) {
    const [selectedImage, setSelectedImage] = useState(0);
    const stripRef = useRef<HTMLDivElement>(null);
    const isFirstRender = useRef(true);

    const files = itemFiles ?? [];
    const hasGallery = files.length > 1;

    // The arrows can move the selection past the visible part of the strip, so
    // centre the active thumbnail. Scrolls the strip itself rather than calling
    // scrollIntoView, which would also move the page. Skipped on mount.
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const strip = stripRef.current;
        const thumb = strip?.querySelector<HTMLElement>(`[data-thumb="${selectedImage}"]`);
        if (!strip || !thumb) return;

        strip.scrollTo({
            left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
            behavior: "smooth",
        });
    }, [selectedImage]);

    const step = (delta: number) => setSelectedImage((prev) => (prev + delta + files.length) % files.length);

    return (
        <div className="flex flex-col gap-4 md:col-span-2">
            <Card className="relative overflow-hidden">
                {files.length ? (
                    <AnimatePresence mode="wait">
                        <motion.img
                            src={CommonUtils.imageSrc(files[selectedImage])}
                            onError={CommonUtils.onImageError}
                            alt={`${itemName} - main`}
                            className="h-[300px] w-full object-contain p-4 sm:h-[380px]"
                            initial={{ opacity: 0.4 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0.4 }}
                            transition={{ duration: 0.2 }}
                            key={selectedImage}
                        />
                    </AnimatePresence>
                ) : (
                    <div className="flex h-[300px] w-full items-center justify-center bg-content2 text-foreground-400 sm:h-[380px]">
                        <div className="flex flex-col items-center gap-2">
                            <PiImageLight aria-hidden className="h-14 w-14" />
                            <p className="text-sm">No image available</p>
                        </div>
                    </div>
                )}

                {hasGallery && (
                    <>
                        <GalleryArrow direction="prev" onClick={() => step(-1)} />
                        <GalleryArrow direction="next" onClick={() => step(1)} />
                    </>
                )}
            </Card>

            {/* relative: makes the thumbnails' offsetLeft relative to the strip,
                which is what the centring above measures against. */}
            {hasGallery && (
                <div
                    ref={stripRef}
                    className="relative overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {/* w-max + mx-auto, not justify-center: centering an overflowing
                        row pushes its start past the left edge, where scrollLeft
                        cannot reach it. Auto margins collapse to 0 instead. */}
                    <div className="mx-auto flex w-max gap-3">
                        {files.map((file: string, idx: number) => (
                            <button
                                key={`${file}-${idx}`}
                                type="button"
                                data-thumb={idx}
                                aria-label={`Show image ${idx + 1}`}
                                aria-pressed={selectedImage === idx}
                                onClick={() => setSelectedImage(idx)}
                                className={cx(
                                    "h-20 w-20 shrink-0 overflow-hidden rounded-medium bg-content1 transition-all",
                                    selectedImage === idx
                                        ? "border-2 border-foreground"
                                        : "border border-default-200 hover:border-default-400",
                                )}
                            >
                                <img
                                    src={CommonUtils.imageSrc(file)}
                                    onError={CommonUtils.onImageError}
                                    alt={`Thumbnail ${idx + 1}`}
                                    className="h-full w-full object-contain p-1"
                                />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ItemDetailImage;
