import {createPrismicPage} from '@/lib/prismic/create-page';

const {Page, generateMetadata} = createPrismicPage('chef');
export {generateMetadata};
export default Page;
