<template>
  <div class="fileModule-container">
    <PdfShow></PdfShow>
    <ReaderModule v-show="showModuleIndex === 0"></ReaderModule>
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

const { showModuleIndex } = useModuleShow();

const route = useRoute();
const caseId = route.query.id;

const OcrDataGet = ref<OcrDataItem>();

const getOcrDataFunc = async () => {
  try {
  } catch (e) {
    console.log("fielMoudules.vue", e);
  }
};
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
