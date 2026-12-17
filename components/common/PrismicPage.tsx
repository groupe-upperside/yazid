import {SliceZone} from '@prismicio/react';
import type {ReactNode} from 'react';
import Layout from '@/components/layout/Layout';
import {components} from '@/components/slices';
import type {PrismicSliceDocument} from '@/types/prismic.type';

export default function PrismicPage({
    doc,
    lang,
    children,
}: {
    doc: PrismicSliceDocument;
    lang: string;
    children?: ReactNode;
}) {
    return (
        <Layout doc={doc} lang={lang}>
            <SliceZone slices={doc.data.slices} components={components} />
            {children}
        </Layout>
    );
}
