import { Skeleton as HeroSkeleton, type SkeletonProps } from "@heroui/react";
import { cx } from "./cx";

/** Loading placeholder with token radius; prefer over spinners for content areas. */
export default function Skeleton({ className, ...props }: Readonly<SkeletonProps>) {
    return <HeroSkeleton className={cx("rounded-medium bg-content2", className)} {...props} />;
}
