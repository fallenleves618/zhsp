<template>
  <div class="fileModule-container">
    <PdfShow @updateMenuItem="updateMenuItem" :ocrData="ocrDataGet"></PdfShow>
    <ReaderModule
      :ocrContent="ocrContent"
      :summaryContent="summaryContent"
      v-show="showModuleIndex === 0"
    ></ReaderModule>
    <AnalyzeModule v-show="showModuleIndex === 1"></AnalyzeModule>
    <VisualizationModule v-show="showModuleIndex === 2"></VisualizationModule>
    <SimilarCaseModule v-show="showModuleIndex === 3"></SimilarCaseModule>
    <InstrumentModule v-show="showModuleIndex === 4"></InstrumentModule>
    <LegalSearchOut v-show="showModuleIndex === 5"></LegalSearchOut>
    <SimilarCaseSearch v-show="showModuleIndex === 6"></SimilarCaseSearch>
  </div>
</template>
<script setup lang="ts">
import type { OcrDataItem } from "~/types/ocrData";
import { useApis } from "#imports";
const { showModuleIndex } = useModuleShow();

const { getOcrDataByStep, getFileName } = useApis();
const route = useRoute();
const caseId = route.query.id;
// console.log("caseId", typeof caseId);
const ocrDataGet = ref<OcrDataItem[]>();

const ocrContent = ref<string>();
const summaryContent = ref<string | null>(null);
const getOcrDataFunc = async () => {
  try {
    const response = await getOcrDataByStep(Number(caseId), "1.1");
    ocrDataGet.value = response.data.data.ocr_data;
    console.log(response.data);
    console.log("ocrData", ocrDataGet.value);
  } catch (e) {
    console.log("fielMoudules.vue", e);
  }
};

const updateMenuItem = (value: string) => {
  ocrDataGet.value?.forEach((ocrDataItem) => {
    const find = ocrDataItem.content.find((item) => {
      return item.page === value;
    });
    if (find) {
      ocrContent.value = find.ocr_content_plaintext;
      console.log("ocrContent", ocrContent.value);
      summaryContent.value = find.summary;
      return;
    }
  });
};
const getOcrPdf = async () => {
  try {
    if (caseId) {
      // const response = await getFileName(caseId.toString(), "final");
      // console.log("fileName", response.data);
    }
  } catch (e) {
    // console.error("fileModules.vue: getFileName", e);
  }
};
onMounted(() => {
  getOcrPdf();
  getOcrDataFunc();
});
</script>

<style lang="scss" scoped>
.fileModule-container {
  width: 100%;
  height: 94%;
  display: flex;
  justify-content: center;
  gap: 0.5%;
}
</style>
