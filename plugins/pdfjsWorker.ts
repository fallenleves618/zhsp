import * as pdfjsLib from "pdfjs-dist";

export default defineNuxtPlugin(() => {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/nuxt/pdfjs/pdf.worker.min.mjs";
});
