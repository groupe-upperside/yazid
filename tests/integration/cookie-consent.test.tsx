import {act, fireEvent, render, screen} from '@testing-library/react';
import CookieConsent, {ManageCookiesButton} from '@/components/common/CookieConsent';

jest.mock('next/script', () => ({
    __esModule: true,
    default: ({id, src}: {id?: string; src?: string}) => <span id={id} data-src={src} />,
}));
const banner = () => screen.queryByRole('dialog', {name: 'Gestion des cookies'});
beforeEach(() => window.localStorage.clear());
afterEach(() => jest.restoreAllMocks());

test('first visit requires a choice before analytics can load', () => {
    const {container} = render(<CookieConsent lang="fr-fr" />);
    expect(banner()).toBeVisible();
    expect(container.querySelector('#ga4')).toBeNull();
    fireEvent.click(screen.getByRole('button', {name: 'Accepter'}));
    expect(banner()).toBeNull();
    expect(window.localStorage.getItem('cookie-consent')).toBe('granted');
    expect(container.querySelector('#ga4')).not.toBeNull();
});

test('saved refusal is respected and settings can be reopened', () => {
    window.localStorage.setItem('cookie-consent', 'denied');
    const {container} = render(
        <>
            <CookieConsent lang="fr-fr" />
            <ManageCookiesButton label="Gérer mes cookies" />
        </>,
    );
    expect(banner()).toBeNull();
    expect(container.querySelector('#ga4')).toBeNull();
    fireEvent.click(screen.getByRole('button', {name: 'Gérer mes cookies'}));
    expect(banner()).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Refuser'}));
    expect(banner()).toBeNull();
});

test('saved consent is used after hydration', () => {
    window.localStorage.setItem('cookie-consent', 'granted');
    const {container} = render(<CookieConsent lang="fr-fr" />);
    expect(banner()).toBeNull();
    expect(container.querySelector('#ga4')).not.toBeNull();
});

test('choices still work when browser storage throws', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage blocked');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage blocked');
    });
    const {container} = render(<CookieConsent lang="fr-fr" />);
    expect(banner()).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Refuser'}));
    expect(banner()).toBeNull();
    expect(container.querySelector('#ga4')).toBeNull();
    act(() => window.dispatchEvent(new Event('cookie-consent:open')));
    fireEvent.click(screen.getByRole('button', {name: 'Accepter'}));
    expect(banner()).toBeNull();
    expect(container.querySelector('#ga4')).not.toBeNull();
});

test('consent from another tab is observed and event listeners are removed', () => {
    const remove = jest.spyOn(window, 'removeEventListener');
    const {container, unmount} = render(<CookieConsent lang="fr-fr" />);
    act(() => {
        window.localStorage.setItem('cookie-consent', 'granted');
        window.dispatchEvent(new StorageEvent('storage', {key: 'cookie-consent', newValue: 'granted'}));
    });
    expect(banner()).toBeNull();
    expect(container.querySelector('#ga4')).not.toBeNull();
    unmount();
    for (const event of ['storage', 'cookie-consent:change', 'cookie-consent:open'])
        expect(remove).toHaveBeenCalledWith(event, expect.any(Function));
});
