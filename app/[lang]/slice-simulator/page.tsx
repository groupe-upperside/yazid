import {SliceZone} from '@prismicio/react';
import {getSlices, SliceSimulator} from '@slicemachine/adapter-next/simulator';
import {redirect} from 'next/navigation';
import {components} from '@/components/slices';

export default async function SliceSimulatorPage({
    searchParams,
}: {
    searchParams: Promise<{state?: string; secret?: string}>;
}) {
    const query = await searchParams;
    if (process.env.SLICE_SIMULATOR_SECRET && query.secret !== process.env.SLICE_SIMULATOR_SECRET) redirect('/');
    const slices = getSlices(query.state);
    return (
        <SliceSimulator>
            <SliceZone slices={slices} components={components} />
        </SliceSimulator>
    );
}
