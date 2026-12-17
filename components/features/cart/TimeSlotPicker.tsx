'use client';

import type {KeyTextField} from '@prismicio/client';
import {useEffect, useRef, useState} from 'react';
import {FaRegClock} from 'react-icons/fa';

import {updateCartField} from '@/lib/snipcart/store';
import {useCartCustomFields} from '@/lib/hooks/useSnipcart';

type Props = {
    placeholder: KeyTextField;
};

const SLOTS = ['10:00 à 12:00', '12:00 à 15:00', '15:00 à 18:00'];

// Days with reduced opening hours, keyed by 'dd-MM' (same format as the 'Date de retrait' field).
const RESTRICTED_SLOTS: Record<string, string[]> = {
    '25-12': ['10:00 à 12:00'],
};

const getSlotsForDate = (date: string | null | undefined) => {
    if (!date) return SLOTS;
    return RESTRICTED_SLOTS[date.slice(0, 5)] ?? SLOTS;
};

export default function TimeSlotPicker({placeholder}: Props) {
    const {'Créneau horaire': slot, 'Date de retrait': date} = useCartCustomFields([
        'Créneau horaire',
        'Date de retrait',
    ]);
    const [open, setOpen] = useState<boolean>(false);
    const pickerRef = useRef<HTMLDivElement>(null);

    const slots = getSlotsForDate(date);

    // Clear a slot that is no longer offered for the selected date (e.g. afternoon slot then 25/12 picked).
    useEffect(() => {
        if (!slot || slots.includes(slot)) return;
        updateCartField('Créneau horaire', null).catch((err) =>
            console.error('Failed to clear unavailable pickup slot:', err),
        );
    }, [slot, slots]);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const handleSelect = async (slotLabel: string) => {
        try {
            await updateCartField('Créneau horaire', slotLabel);
            setOpen(false);
        } catch (error) {
            console.error('Failed to update pickup slot:', error);
        }
    };

    return (
        <div className="relative mx-auto inline-block w-48 xl:w-52" ref={pickerRef}>
            <button
                type="button"
                className="flex w-full select-none items-center gap-2 rounded-sm bg-[#111827] px-4 py-3 text-base text-white"
                onClick={() => setOpen((o) => !o)}
            >
                <FaRegClock className="text-xl" />
                <span>{slot || placeholder}</span>
            </button>

            {open && (
                <div className="absolute left-0 top-full z-50 mt-2 w-full">
                    <div className="grid grid-cols-1 gap-2 rounded-lg bg-[#111827] p-2 shadow-lg">
                        {slots.map((slotLabel) => (
                            <button
                                key={slotLabel}
                                type="button"
                                className={`w-full rounded-sm bg-black px-4 py-2 text-sm text-white transition-opacity hover:opacity-80 ${
                                    slot === slotLabel ? 'opacity-60' : ''
                                }`}
                                onClick={() => handleSelect(slotLabel)}
                            >
                                {slotLabel}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
