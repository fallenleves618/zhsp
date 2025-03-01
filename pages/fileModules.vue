<template>
  <div class="fileModule-container">
    <PdfShow
      @updateMenuItem="updateMenuItem"
      :totalPages="totalPages"
      :ocrData="ocrDataGet"
    ></PdfShow>
    <ReaderModule
      :ocrContent="ocrContent"
      :summaryContent="summaryContent"
      :position-content="positionContent"
      :file-is-change="fileIsChange"
      v-show="showModuleIndex === 0"
      @update-menu="updateMenu"
    ></ReaderModule>
    <AnalyzeModule v-show="showModuleIndex === 1"></AnalyzeModule>
    <VisualizationModule v-show="showModuleIndex === 2"></VisualizationModule>
    <SimilarCaseModule v-show="showModuleIndex === 3"></SimilarCaseModule>
    <InstrumentModule v-show="showModuleIndex === 4"></InstrumentModule>
    <LegalSearchOut v-show="showModuleIndex === 5"></LegalSearchOut>
    <SimilarCaseSearch v-show="showModuleIndex === 6"></SimilarCaseSearch>
    <ClientOnly>
      <AIchat></AIchat>
    </ClientOnly>
  </div>
</template>
<script setup lang="ts">
import type { OcrDataItem } from "~/types/ocrData";
import { useApis } from "#imports";
const { showModuleIndex } = useModuleShow();

const { getOcrDataByStep } = useApis();
const route = useRoute();
const caseId = route.query.id;
const ocrDataGet = ref<OcrDataItem[]>();

const totalPages = ref<number>(0);
const ocrContent = ref<string>("");
const positionContent = ref<string>("");
const summaryContent = ref<string>("");
const fileIsChange = ref<boolean>(false);
const getOcrDataFunc = async () => {
  try {
    const response = await getOcrDataByStep(Number(caseId), "1.1");
    ocrDataGet.value = response.data.data.ocr_data;
    if (ocrDataGet.value?.length) {
      totalPages.value = ocrDataGet.value[ocrDataGet.value?.length - 1].结束页;
    }
    ocrDataGet.value?.forEach((ocrDataItem) => {
      ocrDataItem.content.forEach((contentItem) => {
        if (contentItem.isChanged) {
          contentItem.dir_name = `* ${contentItem.dir_name}`;
        }
      });
    });
  } catch (e) {
    console.log("fielMoudules.vue", e);
  }
};

const updateMenuItem = (value: number) => {
  ocrDataGet.value?.forEach((ocrDataItem) => {
    const find = ocrDataItem.content.find((item) => {
      return item["起始页"] <= value && item["结束页"] >= value;
    });
    if (find) {
      ocrContent.value = find.ocr_content_plaintext;
      summaryContent.value = find.summary;
      positionContent.value = find.卷号页码;
      fileIsChange.value = !!find.isChanged;
      return;
    }
  });
};

const updateMenu = (
  ocrContent: string,
  indexOcr: number,
  indexContent: number
) => {
  if (ocrDataGet.value) {
    ocrDataGet.value[indexOcr].content[indexContent].summary = ocrContent;
    ocrDataGet.value[indexOcr].content[indexContent].isChanged = true;
    fileIsChange.value = true;
    const ocrDirName =
      ocrDataGet.value[indexOcr].content[indexContent].dir_name;
    ocrDataGet.value[indexOcr].content[
      indexContent
    ].dir_name = `* ${ocrDirName}`;
  }
};
onMounted(() => {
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
