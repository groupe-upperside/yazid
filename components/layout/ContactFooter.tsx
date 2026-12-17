import SectionTitle from '@/components/ui/SectionTitle';
import {createClient} from '@/lib/prismic/client';

import Button from '@/components/ui/Button';
import Divider from '@/components/ui/Divider';

export default async function ContactFooter({lang}: {lang: string}) {
    const client = createClient();

    const footer = await client.getSingle('contact_footer', {lang});

    return (
        <section className="bg-[#F7F4EF] p-6 font-avenir tracking-widest md:p-20 xl:p-32">
            <div className="grid">
                <SectionTitle text={footer.data.title} bold={true} centered={true} />
                <Divider centered={true} />
                <p className="text-center text-sm font-medium tracking-widest text-[#9A9A9A] md:text-base">
                    {footer.data.description}
                </p>
                <Button link={footer.data.link} label={footer.data.label} />
            </div>
        </section>
    );
}
