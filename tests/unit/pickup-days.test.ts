import {isClosedDay} from '@/lib/utils/pickupDays';

test('closes Sundays and Mondays except for exceptional openings', () => {
    expect(isClosedDay(new Date(2027, 0, 2))).toBe(false);
    expect(isClosedDay(new Date(2027, 0, 3))).toBe(false);
    expect(isClosedDay(new Date(2027, 0, 4))).toBe(true);
    expect(isClosedDay(new Date(2027, 0, 5))).toBe(false);
    expect(isClosedDay(new Date(2027, 0, 10))).toBe(true);
});
