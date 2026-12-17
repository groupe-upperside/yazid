import type {Content} from '@prismicio/client';

import ContactFooter from '@/components/layout/ContactFooter';
import Footer from '@/components/layout/Footer';
import Header from '@/components/layout/Header';

interface LayoutProps {
    doc: Content.AllDocumentTypes;
    children: React.ReactNode;
    lang: string;
}

export default function Layout({doc, children, lang}: LayoutProps) {
    return (
        <>
            <Header doc={doc} lang={lang} />
            <main>{children}</main>
            {doc.type !== 'press' && <ContactFooter lang={lang} />}
            <Footer lang={lang} />
        </>
    );
}
