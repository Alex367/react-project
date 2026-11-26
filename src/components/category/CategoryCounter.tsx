const CategoryCounter = ({ count }: Readonly<{ count: number }>) => (
    <span
        className="min-w-6 rounded-full bg-content3/60 px-2 py-0.5 text-center text-xs text-foreground-500
        transition-colors group-aria-pressed:bg-primary group-aria-pressed:text-primary-foreground"
    >
        {count}
    </span>
);

CategoryCounter.displayName = "CategoryCounter";

export default CategoryCounter;
