import type {Content} from '@prismicio/client';
export type PrismicSliceDocument = Extract<Content.AllDocumentTypes, {data: {slices: unknown}}>;
export type LocalePageProps = {params: Promise<{lang: string}>};
