'use client';
import type {Content} from '@prismicio/client';
import {isFilled} from '@prismicio/client';
import {PrismicNextLink} from '@prismicio/next';
import {useId} from 'react';
import type {ChangeEventHandler} from 'react';

type Field = Content.FormSliceDefaultPrimaryFormFieldItem;
export default function ContactField({
    field,
    value,
    onChange,
}: {
    field: Field;
    value?: string;
    onChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
}) {
    const id = useId();
    const checkbox = field.field_type === 'checkbox';
    const label = (
        <label
            htmlFor={id}
            className="peer block w-full appearance-none bg-transparent p-0 text-sm text-[#999999] focus:outline-hidden focus:ring-0"
        >
            {field.label}
            {field.required && <sup className="pl-0.5 font-bold text-red-500">*</sup>}
        </label>
    );
    const props = {id, name: field.field_name ?? '', onChange, required: field.required, value: value ?? ''};
    const control =
        field.field_type === 'long text' ? (
            <textarea
                {...props}
                aria-label={field.label ?? undefined}
                className="peer mt-8 block min-h-36 w-full appearance-none border-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:outline-hidden focus:ring-0"
            />
        ) : (
            <input
                {...props}
                type={
                    checkbox
                        ? 'checkbox'
                        : field.field_type === 'phone'
                          ? 'tel'
                          : field.field_type === 'email'
                            ? 'email'
                            : 'text'
                }
                className={
                    checkbox
                        ? 'border-2 border-gray-300 accent-black'
                        : 'peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:outline-hidden focus:ring-0'
                }
            />
        );
    return (
        <div className={`mb-5 w-full ${checkbox ? 'flex flex-row-reverse gap-x-4' : 'block'}`}>
            {isFilled.link(field.link_to_pdf) ? (
                <PrismicNextLink
                    target="_blank"
                    field={field.link_to_pdf}
                    className="text-xs flex w-full cursor-pointer flex-row-reverse justify-end gap-x-4 text-[#707070] underline"
                >
                    {label}
                    {control}
                </PrismicNextLink>
            ) : (
                <>
                    {field.field_type !== 'long text' && label}
                    {control}
                </>
            )}
        </div>
    );
}
