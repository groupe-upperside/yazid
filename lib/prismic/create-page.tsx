import {documentOrNotFound} from '@/lib/prismic/document';
import type {Metadata} from 'next';
import {cache} from 'react';
import PrismicPage from '@/components/common/PrismicPage';
import {createClient} from '@/lib/prismic/client';
import type {LocalePageProps} from '@/types/prismic.type';

type PageType = 'homepage' | 'chef' | 'creations' | 'at_home' | 'coming_soon';

/** Shared contract for CMS pages whose complete body is a Prismic slice zone. */
export function createPrismicPage(type: PageType, uid?: string) {
    const load = cache(async (lang: string) => {
        const client = createClient();
        return (uid ? client.getByUID(type, uid, {lang}) : client.getSingle(type, {lang})).catch(documentOrNotFound);
    });
    return {
        async generateMetadata({params}: LocalePageProps): Promise<Metadata> {
            const {lang} = await params;
            const page = await load(lang);
            return {title: page.data.meta_title, description: page.data.meta_description};
        },
        async Page({params}: LocalePageProps) {
            const {lang} = await params;
            const page = await load(lang);
            return <PrismicPage doc={page} lang={lang} />;
        },
    };
}
