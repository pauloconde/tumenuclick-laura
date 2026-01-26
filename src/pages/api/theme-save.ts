import type { APIRoute } from 'astro';
import { sanityWriter } from '../../lib/sanityWriter';

/**
 * API endpoint for saving theme colors to Sanity
 * 
 * POST /api/theme-save
 * Body: { themeApplication: {...}, themeNavbar: {...}, ... }
 */
export const POST: APIRoute = async ({ request }) => {
    // Check if editor is enabled
    const isEnabled = import.meta.env.THEME_EDITOR_ENABLED === 'true';
    if (!isEnabled) {
        return new Response('Theme editor is disabled', { status: 403 });
    }

    try {
        const themeData = await request.json();

        // Validate that we have data
        if (!themeData || typeof themeData !== 'object') {
            return new Response('Invalid theme data', { status: 400 });
        }

        // Build the patch for the brand document
        const patch = sanityWriter.patch('brand');

        // Apply each theme category
        for (const [category, fields] of Object.entries(themeData)) {
            if (typeof fields === 'object' && fields !== null) {
                for (const [field, value] of Object.entries(fields as Record<string, string>)) {
                    if (typeof value === 'string') {
                        patch.set({ [`${category}.${field}`]: value });
                    }
                }
            }
        }

        // Commit the patch
        await patch.commit();

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        console.error('Theme save error:', error);
        return new Response(
            `Error saving theme: ${error instanceof Error ? error.message : 'Unknown error'}`,
            { status: 500 }
        );
    }
};
