import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('creations');
export {generateMetadata};
export default Page;
