'use client';
import {useEffect, useState} from 'react';
import {subscribeToCart} from '@/lib/snipcart/store';
import type {SnipcartState} from '@/types/snipcart.type';
export type {SnipCartItem, SnipcartDiscount} from '@/types/snipcart.type';

const EMPTY_CART: SnipcartState['cart'] = {items: {items: []}, total: 0};

export function useCartItems() {
    const [cart, setCart] = useState(EMPTY_CART);
    useEffect(() => subscribeToCart((state) => setCart({...state.cart})), []);
    const items = cart.items.items ?? [];
    const discounts = cart.discounts?.items ?? [];
    return {
        items,
        discounts,
        total: cart.total ?? 0,
        itemsTotal: items.reduce((sum, item) => sum + item.quantity, 0),
        totalSaved: discounts.reduce((sum, discount) => sum + (discount.amountSaved ?? 0), 0),
    };
}

export function useCartCustomFields(fieldNames: string[]): Record<string, string> {
    const [fields, setFields] = useState<Record<string, string>>({});
    useEffect(
        () =>
            subscribeToCart((state) =>
                setFields(Object.fromEntries((state.cart.customFields ?? []).map(({name, value}) => [name, value]))),
            ),
        [],
    );
    return Object.fromEntries(fieldNames.map((name) => [name, fields[name] ?? '']));
}
