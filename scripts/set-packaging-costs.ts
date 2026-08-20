/**
 * Script para actualizar el campo packagingCost (Costo del Envase) en Sanity
 *
 * Reglas:
 * - Bebidas (Matchas, Café, Café Frío, Bebidas Calientes, Bebidas Frías): 0
 * - Otras categorías: 0.70
 *
 * Uso: npx tsx scripts/set-packaging-costs.ts
 */

import { createClient } from '@sanity/client';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET || 'production';
const token = process.env.SANITY_DEV_TOKEN;

if (!projectId) {
    console.error('❌ Error: Falta PUBLIC_SANITY_PROJECT_ID en .env.local');
    process.exit(1);
}

if (!token) {
    console.error('❌ Error: Falta SANITY_DEV_TOKEN en .env.local');
    process.exit(1);
}

const client = createClient({
    projectId,
    dataset,
    token,
    apiVersion: '2023-05-03',
    useCdn: false
});

const DRINKS_CATEGORIES = new Set([
    'matchas',
    'cafe',
    'cafe frio',
    'bebidas calientes',
    'bebidas frias',
]);

function normalizeText(text: string): string {
    return (text || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

async function run() {
    console.log('🚀 Conectando con Sanity...');
    console.log(`   Project ID: ${projectId}`);
    console.log(`   Dataset:    ${dataset}\n`);

    try {
        // Fetch all categories
        const categories = await client.fetch<Array<{ _id: string; title: string; packagingCost?: number }>>(
            `*[_type == "category"]{ _id, title, packagingCost }`
        );

        console.log(`📦 Se encontraron ${categories.length} categorías:\n`);

        for (const cat of categories) {
            const normalizedTitle = normalizeText(cat.title);
            const isDrink = DRINKS_CATEGORIES.has(normalizedTitle);
            const cost = isDrink ? 0 : 0.7;

            console.log(`   • [${cat.title}] -> Costo: $${cost.toFixed(2)} (${isDrink ? 'Bebida = 0' : '0.70'})`);

            await client
                .patch(cat._id)
                .set({ packagingCost: cost })
                .commit();
        }

        console.log('\n✅ ¡Todas las categorías fueron actualizadas exitosamente en Sanity!');
    } catch (error: any) {
        console.error('\n❌ Error al actualizar en Sanity:', error.message);
        if (error.statusCode === 401) {
            console.error('\n⚠️ El SANITY_DEV_TOKEN en .env.local no es válido o ha expirado.');
            console.error('   Por favor genera un token con permisos de Editor en: https://sanity.io/manage -> Project -> API -> Tokens');
        }
        process.exit(1);
    }
}

run();
