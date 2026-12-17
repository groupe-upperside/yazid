import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('coming_soon', 'at_home');
export {generateMetadata};
export default Page;
