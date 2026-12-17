/** @jest-environment node */
import {GET} from '@/app/api/product/[id]/route';
import type {NextRequest} from 'next/server';
const request = {} as NextRequest;
const params = {params: Promise.resolve({id: '123'})};
afterEach(() => {
    jest.restoreAllMocks();
    delete process.env.SNIPCART_SECRET_KEY;
});
test('requires server credentials before contacting Snipcart', async () => {
    const fetch = jest.spyOn(global, 'fetch');
    delete process.env.SNIPCART_SECRET_KEY;
    expect((await GET(request, params)).status).toBe(500);
    expect(fetch).not.toHaveBeenCalled();
});
test('returns only the stock fields and keeps credentials server-side', async () => {
    process.env.SNIPCART_SECRET_KEY = 'private-key';
    const fetch = jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(Response.json({stock: 4, allowOutOfStockPurchases: false, privateData: 'hidden'}));
    const response = await GET(request, params);
    expect(await response.json()).toEqual({stock: 4, allowOutOfStockPurchases: false});
    expect(fetch).toHaveBeenCalledWith(
        'https://app.snipcart.com/api/products/123',
        expect.objectContaining({cache: 'no-store'}),
    );
});

test('keeps reserved characters inside the product identifier when calling Snipcart', async () => {
    process.env.SNIPCART_SECRET_KEY = 'private-key';
    const fetch = jest
        .spyOn(global, 'fetch')
        .mockResolvedValue(Response.json({stock: 4, allowOutOfStockPurchases: false}));
    const response = await GET(request, {params: Promise.resolve({id: 'cake/large?price=1#stock'})});
    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledWith(
        'https://app.snipcart.com/api/products/cake%2Flarge%3Fprice%3D1%23stock',
        expect.objectContaining({cache: 'no-store'}),
    );
});
