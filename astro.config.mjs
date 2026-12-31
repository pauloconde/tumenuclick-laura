// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import sanity from '@sanity/astro';
import react from '@astrojs/react';

// Load environment variables
const env = loadEnv(process.env.NODE_ENV || 'development', process.cwd(), '');

const isAmplify =
  process.env.DEPLOY_TARGET === 'amplify' ||
  Boolean(process.env.AMPLIFY_APP_NAME);

const adapter = isAmplify
  ? (await import('@aws-amplifygen3/adapter-astro')).default()
  : (await import('@astrojs/vercel')).default({});

// https://astro.build/config
export default defineConfig({
  output: 'server',
  site: env.CLIENT_URL,

  // Prefetch: carga módulos JS en paralelo para eliminar cadenas de dependencia críticas
  prefetch: {
    prefetchAll: true,      // Prefetch todos los links visibles
    defaultStrategy: 'load' // Cargar inmediatamente al descubrir
  },
  vite: {
    // @ts-ignore
    plugins: [tailwindcss()],
    define: {
      // Expose environment variables to the client (including Sanity Studio)
      'import.meta.env.SANITY_STUDIO_DEV_MODE': JSON.stringify(env.SANITY_STUDIO_DEV_MODE || 'false'),
    },

    ssr: {
      noExternal: ['@magicmenu/ui']
    },
    resolve: {
      alias: {
        'react/compiler-runtime': 'react-compiler-runtime'
      }
    },
    ...(isAmplify
      ? {
          build: {
            rollupOptions: {
              output: {
                manualChunks(id) {
                  if (id.includes('html-escaper')) {
                    return 'html-escaper';
                  }
                }
              }
            }
          }
        }
      : {})
  },

  server: {
    port: 3000
  },

  adapter,

  integrations: [
    sanity({
      projectId: env.PUBLIC_SANITY_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID,
      dataset: 'production',
      studioBasePath: '/admin',
      useCdn: false,
      apiVersion: '2025-11-30',
    }),
    react()
  ]
});
