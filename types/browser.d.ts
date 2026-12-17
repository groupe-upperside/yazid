import type {SnipcartSDK} from './snipcart.type';
export {};
declare global {
    interface Window {
        Snipcart: SnipcartSDK;
        gtag?: (...args: unknown[]) => void;
    }
}
