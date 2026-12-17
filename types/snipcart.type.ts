export interface SnipCartItem {
    id: string;
    uniqueId: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    minQuantity?: number;
    maxQuantity?: number;
    unitPrice?: number;
    basePrice?: number;
    metadata?: Record<string, unknown> | null;
}

export interface SnipcartDiscount {
    id: string;
    code: string;
    amountSaved: number;
    value: number;
    type: 'Rate' | 'Fixed';
}

export interface SnipcartCustomField {
    name: string;
    value: string;
}
export interface SnipcartOrder {
    invoiceNumber?: string;
    token: string;
    total: number;
    currency?: string;
    items: SnipCartItem[] | {items: SnipCartItem[]};
}
export interface SnipcartState {
    cart: {
        items: {items: SnipCartItem[]};
        total: number;
        discounts?: {items: SnipcartDiscount[]};
        customFields?: SnipcartCustomField[];
    };
    session?: {lang?: string};
}
export interface SnipcartSDK {
    store: {getState(): SnipcartState; subscribe(listener: () => void): () => void};
    api: {
        theme: {cart: {open(): Promise<void>}};
        session: {setLanguage(lang: string): void};
        cart: {
            update(data: {customFields: SnipcartCustomField[]}): Promise<unknown>;
            items: {
                remove(id: string): Promise<unknown>;
                update(data: {uniqueId: string; quantity: number}): Promise<unknown>;
            };
            applyDiscount(code: string): Promise<unknown>;
            removeDiscount(code: string): Promise<unknown>;
        };
    };
    events: {on(event: 'cart.confirmed', listener: (cart: SnipcartOrder) => void): void};
}
