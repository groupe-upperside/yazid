'use client';

import Script from 'next/script';
import {useEffect, useState, useSyncExternalStore} from 'react';
import {FaCookieBite} from 'react-icons/fa';
import {IoClose} from 'react-icons/io5';

const GA_MEASUREMENT_ID = 'G-VSX2GL5XBH';
const STORAGE_KEY = 'cookie-consent';
const OPEN_EVENT = 'cookie-consent:open';
const CHANGE_EVENT = 'cookie-consent:change';

type Consent = 'granted' | 'denied';

const readConsent = (): Consent | null => {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        return value === 'granted' || value === 'denied' ? value : null;
    } catch {
        return null;
    }
};

const subscribeConsent = (notify: () => void) => {
    let previous = readConsent();
    const onChange = () => {
        previous = readConsent();
        notify();
    };
    const onStorage = (event: StorageEvent) => {
        if (event.key !== STORAGE_KEY && event.key !== null) return;
        const next = readConsent();
        if (previous === 'granted' && next !== 'granted') {
            clearAnalyticsCookies();
            window.location.reload();
        }
        previous = next;
        notify();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
        window.removeEventListener('storage', onStorage);
        window.removeEventListener(CHANGE_EVENT, onChange);
    };
};

// The server cannot read browser storage; defer both the banner and analytics until hydration.
const readServerConsent = () => 'pending' as const;

const clearAnalyticsCookies = () => {
    const domain = window.location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach((c) => {
        const name = c.split('=')[0].trim();
        if (!name.startsWith('_ga')) return;
        [undefined, domain, `.${domain}`].forEach((d) => {
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ''}`;
        });
    });
};

/**
 * Opens the consent banner again (used by the « Gérer mes cookies » footer link).
 */
export const ManageCookiesButton = ({label}: {label: string}) => (
    <button
        type="button"
        className="text-left text-sm uppercase"
        onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
        {label}
    </button>
);

/**
 * Consent banner (CNIL): Google Analytics is only loaded once the visitor accepts.
 */
export default function CookieConsent({lang}: {lang: string}) {
    const storedConsent = useSyncExternalStore<Consent | null | 'pending'>(
        subscribeConsent,
        readConsent,
        readServerConsent,
    );
    const [sessionConsent, setSessionConsent] = useState<Consent | null>(null);
    const consent = sessionConsent ?? storedConsent;
    const [open, setOpen] = useState(false);
    const isFr = lang.includes('fr');

    useEffect(() => {
        const onOpen = () => setOpen(true);
        window.addEventListener(OPEN_EVENT, onOpen);
        return () => window.removeEventListener(OPEN_EVENT, onOpen);
    }, []);

    const pending = consent === null;
    // Below lg a pending choice shows only a round cookie button until the visitor expands it.
    const [expanded, setExpanded] = useState(false);
    const bannerVisible = open || pending;
    const collapsible = pending && !open;

    // Zenchef's widget iframe (368px wide, bottom-right) is larger than its bubble and sits at the max
    // z-index, so it swallows clicks on the banner and the cookie button: drop it just below them.
    useEffect(() => {
        const root = document.documentElement;
        if (bannerVisible) root.dataset.cookieBanner = '';
        else delete root.dataset.cookieBanner;
        return () => {
            delete root.dataset.cookieBanner;
        };
    }, [bannerVisible]);

    const choose = (value: Consent) => {
        try {
            window.localStorage.setItem(STORAGE_KEY, value);
            setSessionConsent(null);
            window.dispatchEvent(new Event(CHANGE_EVENT));
        } catch {
            // A visitor can still choose for this page when browser storage is unavailable.
            setSessionConsent(value);
        }
        setOpen(false);
        setExpanded(false);

        // GA can't be unloaded once running: drop its cookies and reload without it.
        if (value === 'denied' && consent === 'granted') {
            clearAnalyticsCookies();
            window.location.reload();
            return;
        }
    };

    return (
        <>
            {consent === 'granted' && (
                <>
                    <Script
                        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
                        strategy="afterInteractive"
                    />
                    <Script id="ga4" strategy="afterInteractive">
                        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
                    </Script>
                </>
            )}
            {collapsible && !expanded && (
                <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label={isFr ? 'Gérer les cookies' : 'Cookie settings'}
                    className="fixed bottom-4 left-4 z-[1000] flex size-12 items-center justify-center rounded-full border border-[#707070] bg-[#F7F4EF] text-2xl text-black shadow-lg lg:hidden"
                >
                    <FaCookieBite aria-hidden />
                </button>
            )}
            {bannerVisible && (
                <div
                    role="dialog"
                    aria-live="polite"
                    aria-label={isFr ? 'Gestion des cookies' : 'Cookie settings'}
                    className={`fixed inset-x-4 bottom-4 z-[1000] border border-[#707070] bg-[#F7F4EF] p-4 font-avenir tracking-widest shadow-lg md:p-6 lg:right-auto lg:max-w-md ${
                        collapsible && !expanded ? 'hidden lg:block' : ''
                    }`}
                >
                    {collapsible && (
                        <button
                            type="button"
                            onClick={() => setExpanded(false)}
                            aria-label={isFr ? 'Réduire' : 'Collapse'}
                            className="absolute right-2 top-2 p-2 text-black lg:hidden"
                        >
                            <IoClose aria-hidden className="text-xl" />
                        </button>
                    )}
                    <div className="flex flex-col gap-4">
                        <p className="pr-6 text-sm text-black md:text-base lg:pr-0">
                            {isFr
                                ? "Nous utilisons des cookies de mesure d'audience (Google Analytics) pour améliorer notre site. Vous pouvez les accepter ou les refuser, et modifier votre choix à tout moment via « Gérer mes cookies » en bas de page."
                                : 'We use audience measurement cookies (Google Analytics) to improve our website. You can accept or refuse them, and change your choice at any time via “Manage cookies” at the bottom of the page.'}
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                            <button
                                type="button"
                                onClick={() => choose('denied')}
                                className="border border-black px-4 py-3 text-sm font-medium uppercase text-black sm:flex-1 lg:flex-none lg:px-6"
                            >
                                {isFr ? 'Refuser' : 'Refuse'}
                            </button>
                            <button
                                type="button"
                                onClick={() => choose('granted')}
                                className="border border-black bg-black px-4 py-3 text-sm font-medium uppercase text-white sm:flex-1 lg:flex-none lg:px-6"
                            >
                                {isFr ? 'Accepter' : 'Accept'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
