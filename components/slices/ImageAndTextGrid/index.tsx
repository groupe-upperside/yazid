import StaggeredImages from '@/components/common/StaggeredImages';
import ContentRichText from '@/components/common/ContentRichText';
import type {Content} from '@prismicio/client';
import {PrismicNextImage} from '@prismicio/next';
import type {SliceComponentProps} from '@prismicio/react';

import Button from '@/components/ui/Button';
import Divider from '@/components/ui/Divider';
import SectionTitle from '@/components/ui/SectionTitle';

/**
 * Props for `ImageLeftAndTextGrid`.
 */
export type ImageLeftAndTextGridProps = SliceComponentProps<Content.ImageLeftAndTextGridSlice>;

/**
 * Component for "ImageLeftAndTextGrid" Slices.
 */
const ImageLeftAndTextGrid = ({slice}: ImageLeftAndTextGridProps): React.JSX.Element => {
    const bg = `bg-[${slice.primary.background_color ? slice.primary.background_color : 'white'}]`;
    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={slice.variation}
            className={`p-6 font-avenir tracking-widest md:p-20 xl:p-32 ${bg}`}
        >
            <div className="mx-auto grid max-w-screen-2xl gap-12 rounded-lg xl:grid-cols-12 xl:gap-16">
                <div
                    className={`order-last hidden h-full xl:col-span-5 xl:mt-0 xl:block ${slice.variation === 'imageRight' ? 'xl:order-last' : 'xl:order-first'}`}
                >
                    {slice.primary.image_2.url ? (
                        <StaggeredImages
                            image={slice.primary.image}
                            secondImage={slice.primary.image_2}
                            className="mx-auto flex w-full flex-row gap-x-4 md:w-3/4 lg:w-2/3 xl:w-full"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center">
                            <PrismicNextImage field={slice.primary.image} className="w-3/4 object-cover" />
                        </div>
                    )}
                </div>
                <div className="me-auto place-self-center xl:col-span-7">
                    {slice.primary.title_light ? <SectionTitle text={slice.primary.title_light} /> : null}
                    <SectionTitle text={slice.primary.title} bold={true} />
                    <Divider />
                    <div className="hidden space-y-6 xl:block">
                        <ContentRichText field={slice.primary.description} />
                    </div>
                    {slice.primary.mobile_description_top.length > 0 ? (
                        <div className="block space-y-6 xl:hidden">
                            <ContentRichText field={slice.primary.mobile_description_top} />
                        </div>
                    ) : null}
                    <div
                        className={`order-last block py-16 xl:col-span-5 xl:mt-0 xl:hidden ${slice.variation === 'imageRight' ? 'xl:order-last' : 'xl:order-first'}`}
                    >
                        {slice.primary.image_2.url ? (
                            <StaggeredImages
                                image={slice.primary.image}
                                secondImage={slice.primary.image_2}
                                className="mx-auto flex w-full flex-row gap-x-4 md:w-3/4 lg:w-2/3 xl:w-full"
                            />
                        ) : (
                            <PrismicNextImage
                                field={slice.primary.image}
                                className="mx-auto w-full object-cover px-4 md:w-1/2"
                            />
                        )}
                    </div>
                    <div className="block space-y-6 xl:hidden">
                        <ContentRichText field={slice.primary.mobile_description_bottom} />
                    </div>
                    {slice.primary.link_label ? (
                        <div className="flex flex-col gap-4 md:flex-row">
                            <div className="mx-auto w-fit xl:mx-0">
                                <Button link={slice.primary.link} label={slice.primary.link_label} />
                            </div>
                            {slice.primary.link2_label ? (
                                <div className="mx-auto w-fit xl:mx-0">
                                    <button
                                        className="border-1 mx-auto mt-8 border border-black bg-white px-8 py-4 text-center text-sm font-medium uppercase text-black 2xl:px-12"
                                        data-zc-action={slice?.primary?.link2_zenchef ? 'open' : undefined}
                                    >
                                        {slice.primary.link2_label}
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                </div>
            </div>
        </section>
    );
};

export default ImageLeftAndTextGrid;
