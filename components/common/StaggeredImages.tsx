import type {ImageField} from '@prismicio/client';
import {PrismicNextImage} from '@prismicio/next';
export default function StaggeredImages({
    image,
    secondImage,
    className = 'mx-auto flex w-full flex-row gap-x-4 md:w-3/4 lg:w-2/3 xl:w-full',
}: {
    image: ImageField;
    secondImage: ImageField;
    className?: string;
}) {
    return (
        <div className={className}>
            <div className="w-1/2">
                <PrismicNextImage field={image} className="mb-20 w-full object-cover" />
            </div>
            <div className="w-1/2">
                <PrismicNextImage field={secondImage} className="mt-20 w-full object-cover" />
            </div>
        </div>
    );
}
