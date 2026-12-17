import type {RichTextField} from '@prismicio/client';
import {PrismicRichText} from '@prismicio/react';

export default function ContentRichText({
    field,
    paragraphClassName = 'text-justify text-sm tracking-widest text-[#707070] md:text-base',
    listClassName,
}: {
    field: RichTextField | null | undefined;
    paragraphClassName?: string;
    listClassName?: string;
}) {
    return (
        <PrismicRichText
            field={field}
            components={{
                paragraph: ({children}) => <p className={paragraphClassName}>{children}</p>,
                ...(listClassName
                    ? {list: ({children}: {children: React.ReactNode}) => <ul className={listClassName}>{children}</ul>}
                    : {}),
            }}
        />
    );
}
