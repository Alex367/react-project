import type React from "react";
import { useCallback, useMemo } from "react";
import CommonUtils from "@/util/CommonUtils";
import placeholder from "@/assets/images/placeholder-image.jpg";
import { Image } from "@heroui/react";
import CarouselArrow from "./CarouselArrow";

function Carousel({ orderItems }: Readonly<{ orderItems: { files?: string[] | null }[] }>) {
    const images = useMemo(() => {
        const allImages: { src: string; alt: string; key: string }[] = [];
        orderItems.forEach((item, itemIndex: number) => {
            const files = item.files || [];
            files.forEach((file: string, fileIndex: number) => {
                allImages.push({
                    src: CommonUtils.imageSrc(file),
                    alt: `Item ${itemIndex + 1} - Image ${fileIndex + 1}`,
                    key: `${itemIndex}-${fileIndex}`,
                });
            });
        });
        return allImages;
    }, [orderItems]);

    const handleScroll = useCallback(
        (direction: string) => (e: React.MouseEvent) => {
            e.stopPropagation();
            const carousel = (e.currentTarget.parentNode as HTMLElement).querySelector(".carousel-scroll");
            if (carousel) {
                // Slides are container-wide, so page by the visible width.
                const scrollAmount = carousel.clientWidth * (direction === "left" ? -1 : 1);
                carousel.scrollBy({ left: scrollAmount, behavior: "smooth" });
            }
        },
        [],
    );

    if (images.length === 0) return null;

    const showControls = images.length > 1;

    return (
        <div className="carousel-container group relative h-full w-full bg-content1">
            {showControls && (
                <>
                    <CarouselArrow direction="left" onClick={handleScroll("left")} />
                    <CarouselArrow direction="right" onClick={handleScroll("right")} />
                </>
            )}

            <div className="carousel-scroll flex items-center overflow-x-auto snap-x snap-mandatory h-full scroll-smooth scrollbar-hide">
                {images.map(({ src, alt, key }) => (
                    <div
                        key={key}
                        className="carousel-image flex-shrink-0 snap-center w-full h-full flex items-center justify-center"
                    >
                        <Image
                            alt={alt}
                            src={src}
                            fallbackSrc={placeholder}
                            radius="none"
                            className="max-h-full max-w-full object-contain"
                            classNames={{ wrapper: "flex h-full w-full items-center justify-center p-2" }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Carousel;
