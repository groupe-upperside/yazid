import {getOrderableMetadata, getOrderableWindow} from '@/lib/utils/orderableDates';
import type {SnipCartItem} from '@/types/snipcart.type';
const today = new Date(2026, 9, 31);
const item = (name: string, metadata?: SnipCartItem['metadata']): SnipCartItem => ({
    id: name,
    uniqueId: name,
    name,
    price: 10,
    quantity: 1,
    image: '',
    metadata,
});
test('unrestricted products leave the existing pickup calendar unchanged', () => {
    expect(getOrderableWindow([item('cake')], today)).toEqual({status: 'none'});
    expect(getOrderableMetadata()).toBeUndefined();
});
test('restricted products keep only the intersection, including its last day', () => {
    const result = getOrderableWindow(
        [
            item('cake', {orderableFrom: '2026-11-02', orderableTo: '2026-11-05'}),
            item('tart', {orderableFrom: '2026-11-05', orderableTo: '2026-11-08'}),
        ],
        today,
    );
    expect(result).toEqual({status: 'ok', start: new Date(2026, 10, 5), end: new Date(2026, 10, 5)});
});
test('disjoint or expired windows block checkout', () => {
    expect(getOrderableWindow([item('cake', {orderableTo: '2026-10-30'})], today).status).toBe('unavailable');
    expect(
        getOrderableWindow(
            [item('cake', {orderableFrom: '2026-11-10'}), item('tart', {orderableTo: '2026-11-08'})],
            today,
        ),
    ).toEqual({status: 'unavailable', names: ['cake', 'tart']});
});
test('invalid metadata is ignored while one-sided windows remain valid', () => {
    expect(getOrderableWindow([item('cake', {orderableFrom: 'bad-date'})], today).status).toBe('none');
    expect(getOrderableWindow([item('cake', {orderableFrom: '2026-11-10'})], today)).toEqual({
        status: 'ok',
        start: new Date(2026, 10, 10),
        end: null,
    });
    expect(JSON.parse(getOrderableMetadata('2026-11-10', null)!)).toEqual({orderableFrom: '2026-11-10'});
});
test('preparation days push back the first pickup date', () => {
    const dec17 = new Date(2026, 11, 17);
    expect(getOrderableWindow([item('buche', {preparationDays: 2})], dec17)).toEqual({
        status: 'ok',
        start: new Date(2026, 11, 19),
        end: null,
    });
    // A later fixed start date wins over the lead time; a too-short window becomes unavailable.
    expect(getOrderableWindow([item('buche', {preparationDays: 2, orderableFrom: '2026-12-22'})], dec17)).toMatchObject(
        {status: 'ok', start: new Date(2026, 11, 22)},
    );
    expect(getOrderableWindow([item('buche', {preparationDays: 2, orderableTo: '2026-12-18'})], dec17).status).toBe(
        'unavailable',
    );
    expect(JSON.parse(getOrderableMetadata(null, null, 2)!)).toEqual({preparationDays: 2});
    expect(getOrderableMetadata(null, null, null)).toBeUndefined();
});
