import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('at_home');
export {generateMetadata};
export default Page;
