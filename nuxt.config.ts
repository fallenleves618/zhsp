// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  ssr:false,
  css: ["~/assets/styles/_reset.scss"],
  runtimeConfig: {
    public: {
      backEndUrl: "http://106.55.149.245/procuration/api",
      commonAlgorithmEndUrl: "http://143.150.82.218:8006",
      uploadByNumUrl: "http://143.150.82.218:8082",
      similarCaseSearchUrl: "http://47.120.59.59:8488",
      relevanceLegalSearchUrl: "http://47.113.151.240:8080",

      pdfWorkerSrc: "/_nuxt/node_modules/pdfjs-dist/build/pdf.worker.min.js",
    },
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "~/assets/styles/_animations.scss" as *;
            @use "~/assets/styles/_mixins.scss" as *;
            @use "~/assets/styles/_variables.scss" as *;
            @use "~/assets/styles/_fonts.scss" as *;
          `,
        },
      },
    },
  },

  modules: ["vuetify-nuxt-module"],
  vuetify: {
    vuetifyOptions: "./vuetify.config.ts", // vuetify theme settings
  },

  app: {
    pageTransition: {
      name: "page",
      mode: "default",
    },
  },
});
