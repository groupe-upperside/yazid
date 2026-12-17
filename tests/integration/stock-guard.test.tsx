import {render, waitFor} from '@testing-library/react';
import StockGuard from '@/components/features/cart/StockGuard';
import {useStock} from '@/lib/hooks/useStock';
import type {SnipcartSDK} from '@/types/snipcart.type';
jest.mock('@/lib/hooks/useStock', () => ({useStock: jest.fn()}));
jest.mock('react-hot-toast', () => ({__esModule: true, default: {error: jest.fn()}}));
const cartItem = {id: 'cake', uniqueId: 'cake', name: 'Cake', price: 10, quantity: 5, image: ''};
afterEach(() => jest.clearAllMocks());
test('products allowing orders beyond stock retain their quantity', () => {
    jest.mocked(useStock).mockReturnValue({data: {stock: 1, allowOutOfStockPurchases: true}} as ReturnType<
        typeof useStock
    >);
    const update = jest.fn();
    window.Snipcart = {api: {cart: {items: {update}}}} as unknown as SnipcartSDK;
    render(<StockGuard cartItem={cartItem} />);
    expect(update).not.toHaveBeenCalled();
});
test('products that forbid orders beyond stock are capped at available stock', async () => {
    jest.mocked(useStock).mockReturnValue({data: {stock: 2, allowOutOfStockPurchases: false}} as ReturnType<
        typeof useStock
    >);
    const update = jest.fn();
    window.Snipcart = {api: {cart: {items: {update}}}} as unknown as SnipcartSDK;
    render(<StockGuard cartItem={cartItem} />);
    await waitFor(() => expect(update).toHaveBeenCalledWith({uniqueId: 'cake', quantity: 2}));
});
