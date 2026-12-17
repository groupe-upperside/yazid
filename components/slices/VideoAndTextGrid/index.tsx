'use client';

import ContentRichText from '@/components/common/ContentRichText';

import type {Content} from '@prismicio/client';
import type {SliceComponentProps} from '@prismicio/react';
import {useState} from 'react';
import VideoPlayer from '@/components/common/VideoPlayer';

import Divider from '@/components/ui/Divider';
import SectionTitle from '@/components/ui/SectionTitle';

/**
 * Props for `VideoAndTextGrid`.
 */
export type VideoAndTextGridProps = SliceComponentProps<Content.VideoAndTextGridSlice>;

/**
 * Component for "VideoAndTextGrid" Slices.
 */
const VideoAndTextGrid = ({slice}: VideoAndTextGridProps): React.JSX.Element => {
    const [isPlaying, setIsPlaying] = useState(false);

    const handlePlay = () => {
        setIsPlaying(!isPlaying);
    };

    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={slice.variation}
            className="p-6 font-avenir tracking-widest md:p-20 xl:p-32"
        >
            <div className="mx-auto hidden max-w-screen-2xl gap-12 rounded-lg xl:grid xl:grid-cols-12 xl:gap-16">
                <div
                    className={`order-last min-h-[45rem] xl:col-span-5 xl:mt-0 ${slice.variation === 'videoRight' ? 'xl:order-last' : 'xl:order-first'}`}
                >
                    <VideoPlayer
                        url={slice.primary.video.embed_url ?? ''}
                        playing={isPlaying}
                        onToggle={handlePlay}
                        className="group relative size-full"
                    />
                </div>
                <div className="me-auto place-self-center xl:col-span-7">
                    {slice.primary.title_light ? <SectionTitle text={slice.primary.title_light} /> : null}
                    {slice.variation === 'default' && slice.primary.title ? (
                        <SectionTitle text={slice.primary.title} bold={true} />
                    ) : null}
                    <Divider />
                    <div className="space-y-6">
                        <ContentRichText field={slice.primary.description} />
                    </div>
                </div>
            </div>
            <div className="relative mx-auto block max-w-screen-2xl gap-12 rounded-lg xl:hidden">
                {slice.primary.title_light ? <SectionTitle text={slice.primary.title_light} /> : null}
                {slice.variation === 'default' && slice.primary.title ? (
                    <SectionTitle text={slice.primary.title} bold={true} />
                ) : null}
                <Divider />
                <div className="space-y-6">
                    <ContentRichText field={slice.primary.mobile_description_top} />
                </div>
                <div className="relative min-h-[45rem] py-16">
                    <VideoPlayer
                        url={slice.primary.video.embed_url ?? ''}
                        playing={isPlaying}
                        onToggle={handlePlay}
                        className="group relative mx-auto min-h-[45rem] w-3/4"
                    />
                </div>
                <div className="space-y-6">
                    <ContentRichText field={slice.primary.mobile_description_bottom} />
                </div>
            </div>
        </section>
    );
};

export default VideoAndTextGrid;
