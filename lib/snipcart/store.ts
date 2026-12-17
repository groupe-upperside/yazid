import type {SnipcartState} from '@/types/snipcart.type';

export function subscribeToCart(listener: (state: SnipcartState) => void): () => void {
    let unsubscribe = () => {};
    const start = () => {
        unsubscribe();
        const store = window.Snipcart?.store;
        if (!store) return;
        const sync = () => listener(store.getState());
        sync();
        unsubscribe = store.subscribe(sync);
    };
    document.addEventListener('snipcart.ready', start);
    start();
    return () => {
        document.removeEventListener('snipcart.ready', start);
        unsubscribe();
    };
}

export async function updateCartField(name: string, value: string | null): Promise<void> {
    const sdk = window.Snipcart;
    if (!sdk?.api || !sdk.store) return;
    const others = (sdk.store.getState().cart.customFields ?? []).filter((field) => field.name !== name);
    await sdk.api.cart.update({customFields: value === null ? others : [...others, {name, value}]});
}
