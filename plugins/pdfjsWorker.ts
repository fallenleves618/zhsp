import * as pdfjsLib from "pdfjs-dist";

export default defineNuxtPlugin(() => {
  const runtimeConfig = useRuntimeConfig();
  pdfjsLib.GlobalWorkerOptions.workerSrc = `${runtimeConfig.app.baseURL}pdfjs/pdf.worker.min.mjs`;
});
