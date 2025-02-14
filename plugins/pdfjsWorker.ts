import * as pdfjsLib from "pdfjs-dist";

export default defineNuxtPlugin(() => {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "/_nuxt/node_modules/pdfjs-dist/build/pdf.worker.min.js";
});
