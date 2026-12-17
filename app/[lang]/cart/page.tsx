import {documentOrNotFound} from '@/lib/prismic/document';
import {SliceZone} from '@prismicio/react';
import type {Metadata} from 'next';

import CartRows from '@/components/features/cart/CartRows';
import Layout from '@/components/layout/Layout';
import {createClient} from '@/lib/prismic/client';
import {components} from '@/components/slices';

export async function generateMetadata({params}: {params: Promise<{lang: string}>}): Promise<Metadata> {
    const {lang} = await params;
    const client = createClient();
    const page = await client
        .getSingle('cart', {
            lang,
        })
        .catch(documentOrNotFound);

    return {
        title: page.data.meta_title,
        description: page.data.meta_description,
    };
}

export default async function Index({params}: {params: Promise<{lang: string}>}) {
    const {lang} = await params;
    // The client queries content from the Prismic API
    const client = createClient();
    const page = await client
        .getSingle('cart', {
            lang,
        })
        .catch(documentOrNotFound);

    return (
        <Layout doc={page} lang={lang}>
            <SliceZone slices={page.data.slices} components={components} />
            <CartRows isCartPage={true} isCheckoutPage={false} lang={lang} />
        </Layout>
    );
}
