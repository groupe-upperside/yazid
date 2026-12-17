'use client';

import type {Content} from '@prismicio/client';
import type {SliceComponentProps} from '@prismicio/react';
import {PrismicRichText} from '@prismicio/react';
import type {ChangeEvent} from 'react';
import {useState} from 'react';
import toast from 'react-hot-toast';

import ContactField from '@/components/features/contact/ContactField';
import {sendEmail} from '@/lib/actions/send-email';
import SectionTitle from '@/components/ui/SectionTitle';

/**
 * Props for `Form`.
 */
export type FormProps = SliceComponentProps<Content.FormSlice>;

interface FormValuesProps {
    name: string;
    subject: string;
    message: string;
    indicatif: string;
    phone: string;
    email: string;
}

/**
 * Component for "Form" Slices.
 */
const Form = ({slice}: FormProps): React.JSX.Element => {
    const [formValues, setFormValues] = useState<FormValuesProps>({
        name: '',
        subject: '',
        message: '',
        indicatif: '',
        phone: '',
        email: '',
    });

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        setFormValues({...formValues, [name]: value});
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailData = {
            receiver: ['direction@yigestion.com', 'contact@yigestion.com'],
            templateId: '6182504',
            subject: formValues.subject,
            variables: {...formValues},
        };
        try {
            await sendEmail(emailData);
            toast.success(slice.primary.success_message);
        } catch (error) {
            console.error(error);
            toast.error(slice.primary.error_message);
        }
    };

    return (
        <section
            data-slice-type={slice.slice_type}
            data-slice-variation={slice.variation}
            className="mx-auto w-full bg-white p-6 font-avenir tracking-widest md:p-20 lg:w-3/4 xl:w-2/3 xl:p-32 2xl:w-1/2"
        >
            <SectionTitle text={slice.primary.title} bold={true} centered={true} />
            <div className="flex flex-col items-center justify-center space-y-2 py-16 xl:py-20">
                <PrismicRichText
                    field={slice.primary.description}
                    components={{
                        paragraph: ({children}) => (
                            <p className="text-center tracking-widest text-[#707070]">{children}</p>
                        ),
                        list: ({children}) => (
                            <ul className="list-inside list-disc tracking-widest text-[#707070]">{children}</ul>
                        ),
                    }}
                />
            </div>
            <form onSubmit={handleSubmit}>
                {slice.primary.form_field.map((field, index) => (
                    <ContactField
                        key={index}
                        field={field}
                        value={formValues[field.field_name as keyof FormValuesProps]}
                        onChange={handleChange}
                    />
                ))}
                <div className="flex w-full justify-center">
                    <button
                        type="submit"
                        className="mx-auto mt-8 bg-black px-8 py-4 text-center text-sm font-medium uppercase text-white 2xl:px-12"
                    >
                        {slice.primary.submit_button_label}
                    </button>
                </div>
            </form>
        </section>
    );
};

export default Form;
