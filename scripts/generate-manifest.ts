import { createClient } from '@sanity/client';
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'fs';
import { join } from 'path';
import dotenv from 'dotenv';
import { getThemeColorFromCSS } from '../src/utils/theme.js';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Verificación de seguridad
if (!process.env.PUBLIC_SANITY_PROJECT_ID) {
    console.error('❌ Error: PUBLIC_SANITY_PROJECT_ID no está definido en .env.local');
    process.exit(1);
}

const client = createClient({
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.PUBLIC_SANITY_DATASET || 'production',
    useCdn: false,
    apiVersion: '2024-01-01',
});

/**
 * Genera todos los iconos necesarios en la carpeta /static
 */
async function generateIcons(backgroundColor: string = '#ffffff') {
    let sharp;
    try {
        sharp = (await import('sharp')).default;
    } catch (e) {
        console.warn('⚠️ Sharp no está instalado. Saltando generación de iconos.');
        return;
    }

    const sourcePath = join(process.cwd(), 'public', 'favicon.svg');
    // Definimos la carpeta de destino: "static" en la raíz
    const destDir = join(process.cwd(), 'static');

    // 1. Crear carpeta static si no existe
    if (!existsSync(destDir)) {
        mkdirSync(destDir);
        console.log('📁 Carpeta "static" creada.');
    }

    try {
        const svgBuffer = readFileSync(sourcePath);

        console.log('🖼️  Generando iconos en carpeta /static...');

        // 2. Lista de PNGs a generar
        const iconsToGenerate = [
            { name: 'apple-touch-icon.png', size: 180 },
            { name: 'favicon-96.png', size: 96 },
            { name: 'favicon-192.png', size: 192 },
            { name: 'favicon-512.png', size: 512 }
        ];

        // Generar PNGs
        for (const { name, size } of iconsToGenerate) {
            await sharp(svgBuffer)
                .resize(size, size)
                .flatten({ background: backgroundColor })
                .png()
                .toFile(join(destDir, name));
            console.log(`   ✅ Generado: static/${name} (${size}x${size})`);
        }

        // 3. Generar favicon.ico (Estándar 32x32)
        // Nota: Sharp infiere el formato .ico por la extensión o usamos .toFormat
        await sharp(svgBuffer)
            .resize(32, 32)
            .flatten({ background: backgroundColor })
            .toFile(join(destDir, 'favicon.ico'));
        console.log(`   ✅ Generado: static/favicon.ico (32x32)`);

        // 4. Copiar el SVG original
        copyFileSync(sourcePath, join(destDir, 'favicon.svg'));
        console.log(`   ✅ Copiado: static/favicon.svg`);

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.warn('⚠️ Error generando iconos (verifica que public/favicon.svg exista):', errorMessage);
    }
}

async function generateManifest() {
    console.log(`🔄 Generando manifest para ID: ${process.env.PUBLIC_SANITY_PROJECT_ID}...`);

    try {
        const query = `{
            "brand": *[_type == "brand"][0],
            "config": *[_type == "menu"][0].config
        }`;

        const data = await client.fetch(query);

        // Lógica de nombres: Brand > ENV > Default
        const brandName = data.brand?.name || process.env.SANITY_STUDIO_TITLE || 'Tu Menú Click';
        const themeColor = getThemeColorFromCSS();

        // 🚀 EJECUTAR LA GENERACIÓN DE ICONOS
        await generateIcons('#ffffff');

        const manifest = {
            name: `${brandName}`,
            short_name: brandName,
            description: `Menú digital de ${brandName}`,
            start_url: "/",
            display: "standalone",
            background_color: "#ffffff",
            theme_color: themeColor,
            icons: [
                {
                    src: "/static/favicon.svg", // Ahora apuntan a static si tu server lo sirve
                    sizes: "any",
                    type: "image/svg+xml",
                    purpose: "any"
                },
                {
                    src: "/static/favicon-192.png",
                    sizes: "192x192",
                    type: "image/png",
                    purpose: "any maskable"
                },
                {
                    src: "/static/favicon-512.png",
                    sizes: "512x512",
                    type: "image/png",
                    purpose: "any maskable"
                },
                {
                    src: "/static/apple-touch-icon.png",
                    sizes: "180x180",
                    type: "image/png"
                }
            ]
        };

        // El manifest.json usualmente se queda en public para que sea accesible en root
        const manifestPath = join(process.cwd(), 'public', 'manifest.json');
        writeFileSync(manifestPath, JSON.stringify(manifest, null, 4));

        console.log('✅ manifest.json generado exitosamente!');
        console.log(`   App Name: ${manifest.name}`);

    } catch (error) {
        console.error('❌ Error fatal generando manifest:', error);
    }
}

generateManifest();