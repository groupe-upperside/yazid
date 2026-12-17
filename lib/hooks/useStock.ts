'use client';

import type {NumberField} from '@prismicio/client';
import useSWR from 'swr';

const fetcher = async (url: string) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Stock is temporarily unavailable');
    return response.json();
};

export function useStock(id: NumberField | string) {
    return useSWR<{
        allowOutOfStockPurchases: boolean;
        stock: number;
    }>(id == null ? null : `/api/product/${encodeURIComponent(String(id))}`, fetcher, {
        refreshInterval: 60_000,
    });
}
