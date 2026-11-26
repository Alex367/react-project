import placeholder from "@/assets/images/placeholder-image.jpg";
import CommonUtils from "@/util/CommonUtils";
import { Image } from "@heroui/react";

function ItemCardImage({ name, files }: Readonly<{ name: string; files?: string[] | null }>) {
    const src = CommonUtils.imageSrc(files?.[0]);

    return (
        <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-content1 p-3">
            <Image
                alt={`${name} equipment`}
                radius="none"
                className="max-h-full w-full object-contain"
                classNames={{ wrapper: "h-full w-full flex items-center justify-center" }}
                src={src}
                fallbackSrc={placeholder}
            />
        </div>
    );
}

export default ItemCardImage;
