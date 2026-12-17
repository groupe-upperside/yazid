/** @jest-environment node */
import {renderToString} from 'react-dom/server';
import CookieConsent from '@/components/common/CookieConsent';
test('server rendering never assumes a browser consent choice', () => {
    expect(renderToString(<CookieConsent lang="fr-fr" />)).toBe('');
});
