import '@/styles/globals.css';

import {PrismicPreview} from '@prismicio/next';
import type {Metadata} from 'next';
import Script from 'next/script';
import {Toaster} from 'react-hot-toast';

import CookieConsent from '@/components/common/CookieConsent';
import SnipcartTracking from '@/components/common/SnipcartTracking';
import {createClient, repositoryName} from '@/lib/prismic/client';

export async function generateMetadata({params}: {params: Promise<{lang: string}>}): Promise<Metadata> {
    const {lang} = await params;
    const client = createClient();

    const settings = await client.getSingle('meta', {lang});

    return {
        title: settings.data.site_title,
        description: settings.data.meta_description,
        openGraph: {
            images: [settings.data.og_image.url || ''],
        },
    };
}

export default async function RootLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{lang: string}>;
}) {
    const {lang} = await params;
    return (
        <html lang={lang}>
            <head>
                <link rel="preconnect" href="https://app.snipcart.com" />
                <link rel="preconnect" href="https://cdn.snipcart.com" />
            </head>
            <body className="font-avenir tracking-wide">
                <script async defer src="https://static.cdn.prismic.io/prismic.js?new=true&repo=yazid"></script>
                <Script
                    async
                    src="https://cdn.snipcart.com/themes/v3.7.4/default/snipcart.js"
                    id="snipcart"
                    data-api-key={process.env.SNIPCART_KEY}
                    data-config-add-product-behavior="none"
                    data-cart-custom1-name="Date de retrait"
                    data-cart-custom1-required="true"
                    data-cart-custom2-name="Créneau horaire"
                    data-cart-custom2-required="true"
                ></Script>
                <Script id="zenchef-sdk" src="https://sdk.zenchef.com/v1/sdk.min.js" strategy="afterInteractive" />
                <div
                    className="zc-widget-config"
                    data-restaurant="371280"
                    data-open=""
                    data-lang={lang.includes('fr') ? 'fr' : 'en'}
                ></div>
                <div>
                    <Toaster />
                </div>
                <CookieConsent lang={lang} />
                <SnipcartTracking />
                {children}
            </body>
            <PrismicPreview repositoryName={repositoryName} />
        </html>
    );
}
