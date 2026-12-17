import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('coming_soon', 'click_and_collect');
export {generateMetadata};
export default Page;
