import {redirectToPreviewURL} from '@prismicio/next';
import type {NextRequest} from 'next/server';

import {createClient} from '@/lib/prismic/client';

/**
 * This endpoint handles previews that are launched from the Page Builder.
 */
export async function GET(request: NextRequest) {
    const client = createClient();

    return redirectToPreviewURL({client, request});
}
