import type * as api from "@/api/shared/schema";
import { routes } from "@/config/routes";
import CommonUtils from "@/util/CommonUtils";
import { useNavigate } from "react-router-dom";

/** A search result narrowed to the ones that can be opened: the name is required. */
export type NamedSearchResult = api.ItemSearchResponseDto & { name: string };

const SearchResultItem = ({ item, onClose }: Readonly<{ item: NamedSearchResult; onClose?: () => void }>) => {
    const navigate = useNavigate();

    const handleItemClick = (item: NamedSearchResult) => {
        navigate(routes.itemDetail({ name: item.name }));
        onClose?.();
    };

    return (
        <button
            type="button"
            className="my-1 flex w-full cursor-pointer items-center gap-4 rounded-medium border-b border-divider px-3 py-2
            transition-colors last:border-b-0 hover:bg-content2"
            onClick={() => handleItemClick(item)}
        >
            <img
                className="h-16 w-16 shrink-0 rounded-medium bg-content2 object-contain p-1"
                src={CommonUtils.imageSrc(item.file)}
                onError={CommonUtils.onImageError}
                alt={item.name}
            />
            <p className="min-w-0 flex-1 truncate text-left font-medium text-foreground">{item.name}</p>

            <p className="ml-auto hidden whitespace-nowrap text-sm text-foreground-400 sm:block">Click to open</p>
        </button>
    );
};

export default SearchResultItem;
