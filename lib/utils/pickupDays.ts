import {format} from 'date-fns';

// Exceptional openings on days that are normally closed (Sunday/Monday), as 'yyyy-MM-dd'.
const EXCEPTIONAL_OPENINGS = ['2026-05-31', '2027-01-03'];

export const isClosedDay = (date: Date) => {
    const day = date.getDay();
    return (day === 0 || day === 1) && !EXCEPTIONAL_OPENINGS.includes(format(date, 'yyyy-MM-dd'));
};
