// https://nuxt.com/docs/api/configuration/nuxt-config
// import fs from "fs";
// import path from "path";
// import urls from "./public/config.json";
import legacy from "@vitejs/plugin-legacy";
export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devServer: {
    host: "0.0.0.0",
    port: 3000,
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
  hooks: {
    "build:manifest": (manifest) => {
      const polyfillKey = "vite/legacy-polyfills";
      const polyfillEntry = manifest[polyfillKey];
      if (!polyfillEntry) return;

      const oldManifest = { ...manifest };
      delete oldManifest[polyfillKey];

      for (const key in manifest) {
        delete manifest[key];
      }

      manifest[polyfillKey] = polyfillEntry;
      for (const key in oldManifest) {
        manifest[key] = oldManifest[key];
      }
    },
  },
  runtimeConfig: {
    public: {
      unifiedLoginUrl: process.env.NUXT_PUBLIC_UNIFIED_LOGIN_URL,
      backEndUrl: process.env.NUXT_PUBLIC_BACK_END_URL,
      commonAlgorithmEndUrl: process.env.NUXT_PUBLIC_COMMON_ALGORITHM_END_URL,
      commonAlgorithmEndTestUrl:
        process.env.NUXT_PUBLIC_COMMON_ALGORITHM_END_TEST_URL,
      uploadByNumUrl: process.env.NUXT_PUBLIC_UPLOAD_BY_NUM_URL,
      similarCaseSearchUrl: process.env.NUXT_PUBLIC_SIMILAR_CASE_SEARCH_URL,
      relevanceLegalSearchUrl:
        process.env.NUXT_PUBLIC_RELEVANCE_LEGAL_SEARCH_URL,
      appBaseURL: process.env.NUXT_PUBLIC_APP_BASE_URL,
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
    plugins: [
      legacy({
        targets: ["chrome 86", "chrome 79"], // 指定目标浏览器
        renderLegacyChunks: true,
        modernPolyfills: true, // 为现代浏览器也提供必要的polyfill
        polyfills: [
          // 手动添加可能需要的 polyfills
          "es/array",
          "es/object",
          "es/string",
          "es/promise",
          "es/map",
          "es/set",
          "es/weak-map",
          "es/weak-set",
        ],
        additionalLegacyPolyfills: ["regenerator-runtime/runtime"], // 额外需要的polyfill
      }),
    ],
  },
  build: {
    transpile: ["core-js"], // 确保core-js被转译
  },

  modules: ["vuetify-nuxt-module", "nuxt-lodash"],
  vuetify: {
    vuetifyOptions: "./vuetify.config.ts", // vuetify theme settings
  },
  lodash: {
    prefix: "_",
  },

  app: {
    pageTransition: {
      name: "page",
      mode: "default",
    },
    baseURL: process.env.NUXT_PUBLIC_APP_BASE_URL,
    // head: {
    //   charset: "utf-8",
    //   viewport: "width=device-width, initial-scale=1, maximum-scale=1.1",
    // },
  },
});
