import {NotFoundError} from '@prismicio/client';
import {notFound} from 'next/navigation';
export function documentOrNotFound(error: unknown): never {
    if (error instanceof NotFoundError) notFound();
    throw error;
}
