import { createClient } from '@sanity/client';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local if present
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Configura tu cliente de Sanity
const client = createClient({
    projectId: process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID || 'tu-project-id',
    dataset: 'production',
    apiVersion: '2024-01-01',
    token: process.env.SANITY_DEV_TOKEN,
    useCdn: false, // Necesitamos false para asegurar lectura/escritura fresca
});

async function migrateMenu() {
    console.log('🚀 Iniciando migración de Menú a Categorías y Productos separados...');

    if (!process.env.SANITY_DEV_TOKEN) {
        console.error('❌ ERROR: Falta SANITY_DEV_TOKEN en el entorno (.env.local). No se puede escribir.');
        process.exit(1);
    }

    // 1. Fetch el documento Menu actual
    const menuDoc = await client.fetch(`*[_type == "menu" && _id == "menu"][0]`);

    if (!menuDoc || !menuDoc.sections) {
        console.log('⚠️ No se encontró el documento "menu" o no tiene secciones. Abortando.');
        return;
    }

    console.log(`📦 Encontrado menú con ${menuDoc.sections.length} secciones.`);

    // 2. Transaccionar los cambios para crear Productos y Categorías
    const transaction = client.transaction();

    for (const section of menuDoc.sections) {
        if (section._type !== 'menuSection') {
            console.log(`⏭️  Saltando subcategoría de tipo "${section._type}" en el migrador (Probablemente un productBuilder separado).`);
            continue;
        }

        console.log(`\n📂 Procesando sección: ${section.title || 'Sin Título'}`);

        // Array para guardar las referencias de los nuevos productos
        const productRefs = [];

        // 3. Crear cada plato individualmente como un 'product'
        if (section.items && section.items.length > 0) {
            for (const item of section.items) {

                // Creamos un _id seguro basado en el slug o en el key original
                const safeSlug = item.slug?.current || `prod-${item._key}`;
                const newProductId = `migrated-prod-${safeSlug}`.substring(0, 100);

                const newProduct = {
                    ...item,
                    _id: newProductId, // Definir id explícito ayuda a no duplicar si corremos el script 2 veces por error
                    _type: 'product',
                    available: item.available !== false, // Garantiza que si no está definido asuma true
                };

                // En Sanity createOrReplace asegura que si ya existe lo actualice
                transaction.createOrReplace(newProduct);

                // Construimos el Reference para inyectarlo en la categoría luego
                productRefs.push({
                    _type: 'reference',
                    _ref: newProductId,
                    _key: item._key // Mantenemos la key para mantener el orden
                });

                console.log(`   🌮 Preparando producto: ${item.name || safeSlug}`);
            }
        }

        // 4. Crear el documento 'category'
        const newCategoryId = `migrated-cat-${section._key}`;
        const newCategory = {
            _id: newCategoryId,
            _type: 'category',
            title: section.title,
            subtitle: section.subtitle,
            icon: section.icon,
            version: section.version,
            designConfig: section.designConfig,
            customStyles: section.customStyles,
            extraGroupsRefs: section.extraGroupsRefs,
            products: productRefs, // Array de referencias a los productos recién creados
        };

        transaction.createOrReplace(newCategory);
        console.log(`   ✅ Sección preparada como Categoría con ${productRefs.length} productos referenciados.`);
    }

    // 5. Ejecutar la transacción
    console.log('\n⏳ Ejecutando transacción en Sanity...');
    try {
        await transaction.commit();
        console.log('🎉 Migración completada exitosamente. Los datos viejos del "menu" NO HAN SIDO BORRADOS.');
        console.log('👉 Revisa tu Sanity Studio "Categorías de Menú" y "Listado de Productos".');
    } catch (error) {
        console.error('❌ Error al ejecutar la migración:', error);
    }
}

migrateMenu().catch(console.error);
