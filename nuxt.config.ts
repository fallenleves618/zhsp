// https://nuxt.com/docs/api/configuration/nuxt-config
// import fs from "fs";
// import path from "path";
import urls from "./public/config.json";
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devServer: {
    host: '0.0.0.0',
    port: 3000
  },
  devtools: { enabled: true },
  ssr: false,
  css: ["~/assets/styles/_reset.scss", "@mdi/font/css/materialdesignicons.css"],
  // hooks: {
  //   "build:before": () => {
  //     const configPath = path.resolve(__dirname, "config.json");
  //     const outputPath = path.resolve(__dirname, ".output/public/config.json");
  //     fs.copyFileSync(configPath, outputPath);
  //   },
  // },
  runtimeConfig: {
    public: {
      backEndUrl: urls.BACKEND_URL,
      commonAlgorithmEndUrl: urls.COMMON_ALGORITHM_URL,
      unifiedLoginUrl: urls.UNIFIED_LOGIN_URL,
      uploadByNumUrl: urls.UPLOAD_BY_NUM_URL,
      similarCaseSearchUrl: urls.SIMILAR_CASE_SEARCH_URL,
      relevanceLegalSearchUrl: urls.RELEVANCE_LEGAL_SEARCH_URL,

      // pdfWorkerSrc: "/_nuxt/node_modules/pdfjs-dist/build/pdf.worker.min.js",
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
    baseURL: `${urls.APP_BASE_URL}`,
  },
});
