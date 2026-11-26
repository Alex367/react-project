import { type ReactNode, useCallback, useEffect, useMemo, useReducer } from "react";
import { CartContext, type CartEntry, type CartItem, type CartState, type GeoLocation } from "./CartContext";

const initialState: CartState = {
    cartEntries: [],
    selectedLocation: null,
    isLocationSelected: false,
    priorityDelivery: false,
    deliveryTime: "",
};

const CART_ACTIONS = {
    ADD_INSTANCE: "ADD_INSTANCE",
    REMOVE_INSTANCE: "REMOVE_INSTANCE",
    UPDATE_QUANTITY: "UPDATE_QUANTITY",
    CLEAR_CART: "CLEAR_CART",
    SET_CART_ENTRIES: "SET_CART_ENTRIES",
    SET_DELIVERY_LOCATION: "SET_DELIVERY_LOCATION",
    SET_PRIORITY_DELIVERY: "SET_PRIORITY_DELIVERY",
    SET_DELIVERY_TIME: "SET_DELIVERY_TIME",
    CLEAR_DELIVERY_INFO: "CLEAR_DELIVERY_INFO",
    REPLACE_STATE: "REPLACE_STATE",
} as const;

type CartAction =
    | { type: typeof CART_ACTIONS.ADD_INSTANCE; payload: CartItem }
    | { type: typeof CART_ACTIONS.REMOVE_INSTANCE; payload: { serialNumber: string } }
    | { type: typeof CART_ACTIONS.UPDATE_QUANTITY; payload: { itemToUpdate: string; newItemQuantity: number } }
    | { type: typeof CART_ACTIONS.CLEAR_CART }
    | { type: typeof CART_ACTIONS.SET_CART_ENTRIES; payload: CartEntry[] }
    | {
          type: typeof CART_ACTIONS.SET_DELIVERY_LOCATION;
          payload: { location: GeoLocation | null; isSelected?: boolean };
      }
    | { type: typeof CART_ACTIONS.SET_PRIORITY_DELIVERY; payload: { enabled: boolean; time?: string } }
    | { type: typeof CART_ACTIONS.SET_DELIVERY_TIME; payload: { time: string } }
    | { type: typeof CART_ACTIONS.CLEAR_DELIVERY_INFO }
    | { type: typeof CART_ACTIONS.REPLACE_STATE; payload: CartState };

function handleAddInstance(state: CartState, payload: CartItem): CartState {
    let availableInstanceIndex: number | null = null;
    for (let i = 0; i < payload.instances.length; i++) {
        const instance = payload.instances[i];

        const alreadyInCart = state.cartEntries.some((cartItem) =>
            cartItem.serialNumbers.includes(instance.serialNumber),
        );

        if (instance && !alreadyInCart) {
            availableInstanceIndex = i;
            break;
        }
    }

    if (availableInstanceIndex === null) {
        // Every instance of this item is already in the cart — nothing to add.
        return state;
    }

    const instance = payload.instances[availableInstanceIndex];
    const serialNumber = instance.serialNumber;
    const itemName = payload.name;

    const existingItemIndex = state.cartEntries.findIndex((cartItem) => cartItem.item.name === itemName);

    if (existingItemIndex >= 0) {
        // Item exists, add a serial number to it
        const updatedCartEntries = [...state.cartEntries];
        const existingCartItem = updatedCartEntries[existingItemIndex];

        // Add the serial number to the existing item
        updatedCartEntries[existingItemIndex] = {
            item: { ...existingCartItem.item }, // Keep the item object as is
            serialNumbers: [...existingCartItem.serialNumbers, serialNumber],
        };

        return {
            ...state,
            cartEntries: updatedCartEntries,
        };
    } else {
        // New item, create a new entry with the item and the serial number
        // Create a deep copy of the item to ensure we don't mutate the original
        const itemCopy: CartItem = {
            name: payload.name,
            description: payload.description,
            category: payload.category,
            pricings: payload.pricings ? [...payload.pricings] : [],
            files: payload.files ? [...payload.files] : [],
            instances: payload.instances ? [...payload.instances] : [], // Keep all instances data
            unitRentalCost: payload.unitRentalCost,
            unitSecurityDeposit: payload.unitSecurityDeposit,
        };

        // Create a new cart item with the item data and serialNumber list
        const newCartItem: CartEntry = {
            item: itemCopy,
            serialNumbers: [serialNumber],
        };

        return {
            ...state,
            cartEntries: [...state.cartEntries, newCartItem],
        };
    }
}

function handleRemoveInstance(state: CartState, payload: { serialNumber: string }): CartState {
    const { serialNumber } = payload;

    const itemIndex = state.cartEntries.findIndex((cartItem) => cartItem.serialNumbers.includes(serialNumber));

    if (itemIndex === -1) return state;

    const updatedCartEntries = [...state.cartEntries];
    const cartItem = updatedCartEntries[itemIndex];

    // Filter out the serialNumber
    const remainingSerialNumbers = cartItem.serialNumbers.filter((sn) => sn !== serialNumber);

    if (remainingSerialNumbers.length === 0) {
        // Remove the item completely if no serial numbers left
        updatedCartEntries.splice(itemIndex, 1);
    } else {
        // Update item with remaining serial numbers while preserving the item object
        updatedCartEntries[itemIndex] = {
            item: { ...cartItem.item }, // Keep the item object as is
            serialNumbers: remainingSerialNumbers,
        };
    }

    return {
        ...state,
        cartEntries: updatedCartEntries,
    };
}

function handleUpdateQuantity(state: CartState, payload: { itemToUpdate: string; newItemQuantity: number }): CartState {
    const { itemToUpdate, newItemQuantity } = payload;

    return {
        ...state,
        cartEntries: state.cartEntries.map((cartEntry) => {
            if (cartEntry.item.name !== itemToUpdate) {
                return cartEntry;
            }

            const currentCount = cartEntry.serialNumbers.length;

            if (newItemQuantity > currentCount) {
                const nextInstance = cartEntry.item.instances.find(
                    (instance) => !cartEntry.serialNumbers.includes(instance.serialNumber),
                );

                if (!nextInstance) return cartEntry;

                return {
                    ...cartEntry,
                    serialNumbers: [...cartEntry.serialNumbers, nextInstance.serialNumber],
                };
            }

            if (newItemQuantity < currentCount) {
                return {
                    ...cartEntry,
                    serialNumbers: cartEntry.serialNumbers.slice(0, newItemQuantity),
                };
            }

            return cartEntry;
        }),
    };
}

function handleClearCart(): CartState {
    return {
        ...initialState,
    };
}

function handleSetDeliveryLocation(
    state: CartState,
    payload: { location: GeoLocation | null; isSelected?: boolean },
): CartState {
    const { location, isSelected = true } = payload;
    return {
        ...state,
        selectedLocation: location,
        isLocationSelected: isSelected,
    };
}

function handleSetPriorityDelivery(state: CartState, payload: { enabled: boolean; time?: string }): CartState {
    const { enabled, time = "" } = payload;
    return {
        ...state,
        priorityDelivery: enabled,
        deliveryTime: enabled ? time || state.deliveryTime : "",
    };
}

function handleSetDeliveryTime(state: CartState, payload: { time: string }): CartState {
    return {
        ...state,
        deliveryTime: payload.time,
    };
}

function handleClearDeliveryInfo(state: CartState): CartState {
    return {
        ...state,
        selectedLocation: null,
        isLocationSelected: false,
        priorityDelivery: false,
        deliveryTime: "",
    };
}

function setCartEntriesCart(state: CartState, payload: CartEntry[]): CartState {
    return {
        ...state,
        cartEntries: payload,
    };
}

function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
        case CART_ACTIONS.ADD_INSTANCE:
            return handleAddInstance(state, action.payload);

        case CART_ACTIONS.REMOVE_INSTANCE:
            return handleRemoveInstance(state, action.payload);

        case CART_ACTIONS.UPDATE_QUANTITY:
            return handleUpdateQuantity(state, action.payload);

        case CART_ACTIONS.CLEAR_CART:
            return handleClearCart();

        case CART_ACTIONS.SET_CART_ENTRIES:
            return setCartEntriesCart(state, action.payload);

        case CART_ACTIONS.SET_DELIVERY_LOCATION:
            return handleSetDeliveryLocation(state, action.payload);

        case CART_ACTIONS.SET_PRIORITY_DELIVERY:
            return handleSetPriorityDelivery(state, action.payload);

        case CART_ACTIONS.SET_DELIVERY_TIME:
            return handleSetDeliveryTime(state, action.payload);

        case CART_ACTIONS.CLEAR_DELIVERY_INFO:
            return handleClearDeliveryInfo(state);

        case CART_ACTIONS.REPLACE_STATE:
            return action.payload;

        default:
            return state;
    }
}

/** Item fields as they come back from localStorage. Trusted for shape only. */
type StoredCartItem = Partial<CartItem>;

type StoredCartEntry = {
    item?: StoredCartItem;
    serialNumbers?: string[];
};

type StoredCart = Partial<Omit<CartState, "cartEntries">> & {
    cartEntries?: StoredCartEntry[];
};

/** Rebuilds a complete entry from a stored one, filling in whatever the stored shape lacks. */
function toCartEntry(stored: StoredCartEntry): CartEntry {
    const source = stored.item ?? {};
    const instances = Array.isArray(source.instances) ? source.instances : [];
    const serialNumbers = Array.isArray(stored.serialNumbers) ? stored.serialNumbers : [];

    return {
        item: {
            name: source.name ?? "",
            description: source.description ?? "",
            category: source.category ?? "",
            pricings: Array.isArray(source.pricings) ? source.pricings : [],
            files: Array.isArray(source.files) ? source.files : [],
            instances,
            unitRentalCost: source.unitRentalCost,
            unitSecurityDeposit: source.unitSecurityDeposit,
        },
        serialNumbers,
    };
}

/** Rebuilds cart state from `localStorage`, tolerating bad data. */
function readCartFromStorage(): CartState {
    const savedCart = localStorage.getItem("cart");

    if (!savedCart) return initialState;

    try {
        const parsedCart = JSON.parse(savedCart) as StoredCart;

        const storedEntries = Array.isArray(parsedCart.cartEntries) ? parsedCart.cartEntries : [];

        const priorityDelivery = parsedCart.priorityDelivery || false;

        return {
            cartEntries: storedEntries.map(toCartEntry),
            selectedLocation: parsedCart.selectedLocation || null,
            isLocationSelected: parsedCart.isLocationSelected || false,
            priorityDelivery,
            // An empty string is a valid saved value, so only `undefined` falls back.
            deliveryTime: priorityDelivery ? (parsedCart.deliveryTime ?? "") : "",
        };
    } catch (error) {
        console.error("Error parsing cart from localStorage:", error);
        localStorage.removeItem("cart");
        return initialState;
    }
}

/** Serializes cart state to the persisted shape (item object + serialNumbers array). */
function serializeCartState(state: CartState): string {
    return JSON.stringify({
        selectedLocation: state.selectedLocation || "",
        isLocationSelected: state.isLocationSelected || "",
        priorityDelivery: state.priorityDelivery || "",
        deliveryTime: state.deliveryTime || "",
        cartEntries: state.cartEntries.map((cartItem) => ({
            item: {
                name: cartItem.item.name,
                description: cartItem.item.description || "",
                category: cartItem.item.category || "",
                // The trailing spread used to overwrite an explicit field list, so every
                // pricing field is persisted; kept as-is to preserve the stored shape.
                pricings: Array.isArray(cartItem.item.pricings)
                    ? cartItem.item.pricings.map((pricing) => ({ ...pricing }))
                    : [],
                files: Array.isArray(cartItem.item.files) ? cartItem.item.files : [],
                instances: Array.isArray(cartItem.item.instances)
                    ? cartItem.item.instances.map((instance) => ({
                          serialNumber: instance.serialNumber,
                          unavailablePeriods: Array.isArray(instance.unavailablePeriods)
                              ? instance.unavailablePeriods
                              : [],
                      }))
                    : [],
                unitRentalCost: cartItem.item.unitRentalCost || "",
                unitSecurityDeposit: cartItem.item.unitSecurityDeposit || "",
            },
            serialNumbers: Array.isArray(cartItem.serialNumbers) ? cartItem.serialNumbers : [],
        })),
    });
}

const CartProvider = ({ children }: { children: ReactNode }) => {
    const [state, dispatch] = useReducer(cartReducer, undefined, readCartFromStorage);

    useEffect(() => {
        try {
            const serialized = serializeCartState(state);
            // Skip no-op writes so a value mirrored in from another tab doesn't
            // echo straight back out and ping-pong between tabs.
            if (serialized !== localStorage.getItem("cart")) {
                localStorage.setItem("cart", serialized);
            }
        } catch (error) {
            console.error("Error saving cart to localStorage:", error);
        }
    }, [state]);

    // Mirror in changes made in other tabs.
    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== null && event.key !== "cart") return;
            dispatch({ type: CART_ACTIONS.REPLACE_STATE, payload: readCartFromStorage() });
        };

        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    const isInCart = useCallback(
        (serialNumber: string) => {
            return state.cartEntries.some((cartItem) => cartItem.serialNumbers.includes(serialNumber));
        },
        [state.cartEntries],
    );

    const getItemQuantity = useCallback(
        (itemName: string) => {
            const cartItem = state.cartEntries.find((cartItem) => cartItem.item.name === itemName);
            return cartItem ? cartItem.serialNumbers.length : 0;
        },
        [state.cartEntries],
    );

    const getCartItem = useCallback(
        (itemName: string) => {
            return state.cartEntries.find((cartItem) => cartItem.item.name === itemName);
        },
        [state.cartEntries],
    );

    const getAllSerialNumbers = useCallback(() => {
        return state.cartEntries.flatMap((cartItem) => cartItem.serialNumbers);
    }, [state.cartEntries]);

    const addToCart = useCallback((itemToAdd: CartItem) => {
        dispatch({
            type: CART_ACTIONS.ADD_INSTANCE,
            payload: itemToAdd,
        });
    }, []);

    const removeFromCart = useCallback((serialNumber: string) => {
        dispatch({
            type: CART_ACTIONS.REMOVE_INSTANCE,
            payload: { serialNumber },
        });
    }, []);

    const updateQuantity = useCallback((itemToUpdate: string, newItemQuantity: number) => {
        dispatch({
            type: CART_ACTIONS.UPDATE_QUANTITY,
            payload: { itemToUpdate, newItemQuantity },
        });
    }, []);

    const clearCart = useCallback(() => {
        dispatch({ type: CART_ACTIONS.CLEAR_CART });
    }, []);

    const setCartEntries = useCallback((entries: CartEntry[]) => {
        dispatch({
            type: CART_ACTIONS.SET_CART_ENTRIES,
            payload: entries,
        });
    }, []);

    const setDeliveryLocation = useCallback((location: GeoLocation | null, isSelected = true) => {
        dispatch({
            type: CART_ACTIONS.SET_DELIVERY_LOCATION,
            payload: { location, isSelected },
        });
    }, []);

    const setPriorityDelivery = useCallback((enabled: boolean, time = "") => {
        dispatch({
            type: CART_ACTIONS.SET_PRIORITY_DELIVERY,
            payload: { enabled, time },
        });
    }, []);

    const setDeliveryTime = useCallback((time: string) => {
        dispatch({
            type: CART_ACTIONS.SET_DELIVERY_TIME,
            payload: { time },
        });
    }, []);

    const clearDeliveryInfo = useCallback(() => {
        dispatch({ type: CART_ACTIONS.CLEAR_DELIVERY_INFO });
    }, []);

    const getTotalItemsCount = useCallback(() => {
        return state.cartEntries.reduce((total, cartItem) => total + cartItem.serialNumbers.length, 0);
    }, [state.cartEntries]);

    const contextValue = useMemo(
        () => ({
            cartEntries: state.cartEntries,
            selectedLocation: state.selectedLocation,
            isLocationSelected: state.isLocationSelected,
            priorityDelivery: state.priorityDelivery,
            deliveryTime: state.deliveryTime,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            isInCart,
            getItemQuantity,
            getCartItem,
            getAllSerialNumbers,
            itemCount: getTotalItemsCount(),
            setDeliveryLocation,
            setPriorityDelivery,
            setDeliveryTime,
            clearDeliveryInfo,
            setCartEntries,
        }),
        [
            state,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            isInCart,
            getItemQuantity,
            getCartItem,
            getAllSerialNumbers,
            getTotalItemsCount,
            setDeliveryLocation,
            setPriorityDelivery,
            setDeliveryTime,
            clearDeliveryInfo,
            setCartEntries,
        ],
    );

    return <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>;
};

export { CartProvider };
