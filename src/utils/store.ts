import { create, type StoreApi, type UseBoundStore } from "zustand";

type StateUpdater<T> = T | ((prev: T) => T);

function resolveStateUpdater<T>(updater: StateUpdater<T>, prev: T): T {
    return typeof updater === "function"
        ? (updater as (prev: T) => T)(prev)
        : updater;
}

type FieldSetters<TData extends object> = {
    [K in keyof TData & string as `set${Capitalize<K>}`]: (
        updater: StateUpdater<TData[K]>,
    ) => void;
};

type ResourceStoreState<TData extends object> = TData &
    FieldSetters<TData> & {
        reset: () => void;
    };

export function createResourceStore<TData extends object>(
    initialState: TData,
): UseBoundStore<StoreApi<ResourceStoreState<TData>>> {
    return create<ResourceStoreState<TData>>()((set) => {
        const setters = {} as FieldSetters<TData>;

        for (const key of Object.keys(initialState) as Array<
            keyof TData & string
        >) {
            const setterName =
                `set${key.charAt(0).toUpperCase()}${key.slice(1)}` as keyof FieldSetters<TData>;

            setters[setterName] = ((
                updater: StateUpdater<TData[typeof key]>,
            ) =>
                set(
                    (state) =>
                        ({
                            [key]: resolveStateUpdater(updater, state[key]),
                        }) as Partial<ResourceStoreState<TData>>,
                )) as FieldSetters<TData>[typeof setterName];
        }

        return {
            ...initialState,
            ...setters,
            reset: () => set(initialState),
        };
    });
}
