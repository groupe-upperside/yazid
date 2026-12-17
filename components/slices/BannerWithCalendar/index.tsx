'use client';

import type {Content} from '@prismicio/client';
import {isFilled} from '@prismicio/client';
import type {SliceComponentProps} from '@prismicio/react';
import {PrismicRichText} from '@prismicio/react';
import {useMemo} from 'react';

import CartRows from '@/components/features/cart/CartRows';
import DatePicker from '@/components/features/cart/DatePicker';
import SectionTitle from '@/components/ui/SectionTitle';
import TimeSlotPicker from '@/components/features/cart/TimeSlotPicker';

const parisDateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
});

const isBlockedWeekday = (date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 1;
};

const getParisDateParts = (date: Date) => {
    const parts = parisDateTimeFormatter.formatToParts(date);
    const values = Object.fromEntries(
        parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value] as const),
    ) as Record<'year' | 'month' | 'day' | 'hour', string>;

    return {
        year: Number(values.year),
        month: Number(values.month),
        day: Number(values.day),
        hour: Number(values.hour),
    };
};

const getNextPickupDate = (now: Date) => {
    const {year, month, day, hour} = getParisDateParts(now);
    const minDate = new Date(year, month - 1, day);

    minDate.setHours(0, 0, 0, 0);
    minDate.setDate(minDate.getDate() + (hour < 21 ? 1 : 2));

    while (isBlockedWeekday(minDate)) {
        minDate.setDate(minDate.getDate() + 1);
    }

    return minDate;
};

/**
 * Props for `BannerWithCalendar`.
 */
export type BannerWithCalendarProps = SliceComponentProps<Content.BannerWithCalendarSlice>;

/**
 * Reusable PrismicRichText component
 */
const ReusablePrismicRichText = ({
    field,
    centered = false,
}: {
    field: import('@prismicio/client').RichTextField | null;
    centered: boolean;
}) => (
    <PrismicRichText
        field={field}
        components={{
            paragraph: ({children}) => (
                <p
                    className={`paragraph-style ${centered ? 'text-center' : 'text-left'} text-sm font-medium tracking-widest text-gray-400 md:text-base`}
                >
                    {children}
                </p>
            ),
            list: ({children}) => (
                <ul className="list-style list-inside list-disc tracking-widest text-gray-500">{children}</ul>
            ),
        }}
    />
);

/**
 * Component for "BannerWithCalendar" Slices.
 */
const BannerWithCalendar = ({slice}: BannerWithCalendarProps): React.JSX.Element => {
    const {
        title_bold,

        pick_up_date_title,
        pick_up_date_description,
        pick_up_date_day,
        pick_up_date_slot,

        pick_up_date_title_uppercase,
        button_position,

        excluded_dates,
    } = slice.primary;
    const defaultOptions = slice.variation === 'default' ? slice.primary : undefined;
    const calendarOptions = slice.variation === 'calendarOnly' ? slice.primary : undefined;
    const upper_separator_text = defaultOptions?.upper_separator_text;
    const lower_separator_text = defaultOptions?.lower_separator_text;
    const padding_bottom = calendarOptions?.padding_bottom;
    const width = calendarOptions?.width;
    const include_cart = calendarOptions?.include_cart;

    const dateOverrides = useMemo(() => {
        const minDate = getNextPickupDate(new Date());
        return {minDate};
    }, []);

    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={slice.variation}
            className={width ? `lg:${width} w-full` : 'w-full'}
        >
            <div
                className={`bg-[#F7F4EF] ${padding_bottom || 'pb-12 md:pb-20 xl:pb-32'} font-avenir tracking-widest ${!width ? 'px-6 pt-12 md:px-20 md:pt-20 xl:px-32 xl:pt-32 ' : ''}`}
            >
                {title_bold ? <SectionTitle text={title_bold} bold={true} centered={true} /> : null}
                {slice.variation === 'default' && (
                    <>
                        {isFilled.richText(upper_separator_text) && (
                            <div className="space-y-2">
                                <ReusablePrismicRichText centered={true} field={upper_separator_text} />
                            </div>
                        )}
                        <hr className="border-0.5 m-6 mx-auto flex h-0.5 w-28 border-gray-400" />
                        {isFilled.richText(lower_separator_text) && (
                            <div className="space-y-2">
                                <ReusablePrismicRichText centered={true} field={lower_separator_text} />
                            </div>
                        )}
                    </>
                )}

                <div
                    className={`${include_cart ? 'mt-8 gap-4' : 'mt-6 gap-10'} items-center justify-between bg-white p-6 ${button_position === 'right' ? 'flex flex-col sm:flex-row' : 'flex flex-col'}`}
                >
                    <div className="space-y-4">
                        <p
                            className={`text-left text-sm font-bold tracking-widest text-black md:text-base ${pick_up_date_title_uppercase ? 'uppercase' : ''}`}
                        >
                            {pick_up_date_title}
                        </p>
                        <div className="space-y-2">
                            <ReusablePrismicRichText field={pick_up_date_description} centered={false} />
                        </div>
                    </div>
                    <div className={`flex gap-6 ${button_position === 'right' ? 'flex-col' : 'flex-col md:flex-row'}`}>
                        <DatePicker
                            placeholder={pick_up_date_day}
                            excludedDates={excluded_dates}
                            minDate={dateOverrides.minDate}
                        />
                        <TimeSlotPicker placeholder={pick_up_date_slot} />
                    </div>
                </div>
                {include_cart ? <CartRows isCheckoutPage={true} /> : null}
            </div>
        </section>
    );
};

export default BannerWithCalendar;
