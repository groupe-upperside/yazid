import ContentRichText from '@/components/common/ContentRichText';
import type {Content} from '@prismicio/client';
import type {SliceComponentProps} from '@prismicio/react';

/**
 * Props for `BlockTextCentered`.
 */
export type BlockTextCenteredProps = SliceComponentProps<Content.BlockTextCenteredSlice>;

/**
 * Component for "BlockTextCentered" Slices.
 */
const BlockTextCentered = ({slice}: BlockTextCenteredProps): React.JSX.Element => {
    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={slice.variation}
            className="p-6 font-avenir tracking-widest md:p-20 xl:p-32"
        >
            <div className="flex flex-col justify-center space-y-6">
                <ContentRichText
                    field={slice.primary.text}
                    paragraphClassName="text-center text-sm tracking-widest text-[#707070] md:text-base"
                />
            </div>
        </section>
    );
};

export default BlockTextCentered;
