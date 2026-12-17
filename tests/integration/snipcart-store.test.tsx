import {act, renderHook} from '@testing-library/react';
import {useCartCustomFields, useCartItems} from '@/lib/hooks/useSnipcart';
import {updateCartField} from '@/lib/snipcart/store';
import type {SnipcartSDK, SnipcartState} from '@/types/snipcart.type';
function setup() {
    const listeners = new Set<() => void>();
    const state: SnipcartState = {
        cart: {
            items: {items: []},
            total: 0,
            customFields: [
                {name: 'Date de retrait', value: '10-11-2026'},
                {name: 'Créneau horaire', value: '10:00 à 12:00'},
            ],
        },
    };
    const update = jest.fn().mockResolvedValue({});
    window.Snipcart = {
        store: {
            getState: () => state,
            subscribe: (listener: () => void) => {
                listeners.add(listener);
                return () => {
                    listeners.delete(listener);
                };
            },
        },
        api: {cart: {update}},
    } as unknown as SnipcartSDK;
    return {state, listeners, update, emit: () => act(() => listeners.forEach((listener) => listener()))};
}
afterEach(() => {
    Reflect.deleteProperty(window, 'Snipcart');
});
test('subscriptions started after SDK readiness are disposed on unmount', () => {
    const f = setup();
    const sdk = window.Snipcart;
    Reflect.deleteProperty(window, 'Snipcart');
    const {result, unmount} = renderHook(() => useCartItems());
    expect(result.current.itemsTotal).toBe(0);
    act(() => {
        window.Snipcart = sdk;
        document.dispatchEvent(new Event('snipcart.ready'));
    });
    expect(f.listeners.size).toBe(1);
    f.state.cart.items.items = [{id: 'cake', uniqueId: 'cake', name: 'Cake', quantity: 2, price: 10, image: ''}];
    f.state.cart.total = 20;
    f.emit();
    expect(result.current.itemsTotal).toBe(2);
    expect(result.current.total).toBe(20);
    unmount();
    expect(f.listeners.size).toBe(0);
});
test('changing selected field names does not leak or duplicate subscriptions', () => {
    const f = setup();
    const {result, rerender, unmount} = renderHook(({names}) => useCartCustomFields(names), {
        initialProps: {names: ['Date de retrait']},
    });
    expect(result.current['Date de retrait']).toBe('10-11-2026');
    rerender({names: ['Créneau horaire']});
    expect(result.current['Créneau horaire']).toBe('10:00 à 12:00');
    expect(f.listeners.size).toBe(1);
    unmount();
    expect(f.listeners.size).toBe(0);
});
test('updating or clearing pickup date preserves other custom fields', async () => {
    const f = setup();
    await updateCartField('Date de retrait', '12-11-2026');
    expect(f.update).toHaveBeenLastCalledWith({
        customFields: [
            {name: 'Créneau horaire', value: '10:00 à 12:00'},
            {name: 'Date de retrait', value: '12-11-2026'},
        ],
    });
    await updateCartField('Date de retrait', null);
    expect(f.update).toHaveBeenLastCalledWith({customFields: [{name: 'Créneau horaire', value: '10:00 à 12:00'}]});
});
