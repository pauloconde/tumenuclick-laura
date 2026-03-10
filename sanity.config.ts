import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schema } from './src/schema/';
import Favicon from './src/schema/inputs/FaviconPreview';
import { esESLocale } from '@sanity/locale-es-es';
import { codeInput } from '@sanity/code-input';

// Define the singleton document types
const singletonTypes = new Set(['brand', 'menu', 'siteConfig']);

// Define the singleton actions (only publish, discard changes, restore)
const singletonActions = new Set(['publish', 'discardChanges', 'restore']);

export default defineConfig({
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: 'production',
  title: import.meta.env.SANITY_STUDIO_TITLE || 'Tu Menú Click Dashboard',
  icon: Favicon,

  plugins: [
    codeInput(),
    esESLocale(),
    structureTool({
      structure: (S) =>
        S.list()
          .title('Contenido')
          .items([
            S.listItem()
              .title('Configuración del Sitio')
              .id('siteConfig')
              .child(
                S.document()
                  .schemaType('siteConfig')
                  .documentId('siteConfig')
              ),
            S.listItem()
              .title('Marca')
              .id('brand')
              .child(
                S.document()
                  .schemaType('brand')
                  .documentId('brand')
              ),
            S.listItem()
              .title('Configuración del Menú')
              .id('menu')
              .child(
                S.document()
                  .schemaType('menu')
                  .documentId('menu')
              ),
            S.divider(),
            S.listItem()
              .title('Listado de Productos')
              .id('product')
              .child(
                S.documentTypeList('product')
              ),
            S.listItem()
              .title('Categorías de Menú')
              .id('category')
              .child(
                S.documentTypeList('category')
              ),
            S.divider(),
            ...S.documentTypeListItems().filter(
              (listItem) => !['siteConfig', 'brand', 'menu', 'product', 'category'].includes(listItem.getId() as string)
            ),
          ])
    }),
  ],

  schema: {
    types: schema,
    // Filter out singleton types from the "create new" dialog
    templates: (templates) =>
      templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },

  document: {
    // For singleton types, filter out actions that are not allowed (like delete or duplicate)
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({ action }) => action && singletonActions.has(action))
        : input,
  },
});