import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('homepage');
export {generateMetadata};
export default Page;

export async function generateStaticParams() {
    const {createClient} = await import('@/lib/prismic/client');
    const repository = await createClient().getRepository();
    return repository.languages.map(({id}) => ({lang: id}));
}
