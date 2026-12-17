'use client';
export default function QuantityControl({
    value,
    min = 1,
    max = 1000,
    onChange,
    buttonClassName,
    valueClassName,
    lang = 'fr',
}: {
    value: number;
    min?: number;
    max?: number;
    onChange: (value: number) => void;
    buttonClassName?: string;
    valueClassName?: string;
    lang?: string;
}) {
    const isFr = lang.startsWith('fr');
    return (
        <>
            <button
                type="button"
                className={buttonClassName}
                disabled={value <= min}
                onClick={() => onChange(Math.max(min, value - 1))}
                aria-label={isFr ? 'Diminuer la quantité' : 'Decrease quantity'}
            >
                -
            </button>
            <span className={valueClassName} aria-live="polite">
                {value}
            </span>
            <button
                type="button"
                className={buttonClassName}
                disabled={value >= max}
                onClick={() => onChange(Math.min(max, value + 1))}
                aria-label={isFr ? 'Augmenter la quantité' : 'Increase quantity'}
            >
                +
            </button>
        </>
    );
}
