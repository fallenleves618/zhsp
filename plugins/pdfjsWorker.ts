import * as pdfjsLib from "pdfjs-dist";

export default defineNuxtPlugin(() => {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
});
