<template>
  <div class="fileModule-container">
    <PdfShow
      v-show="showModuleIndex !== 7"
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
    <VisualizationModule v-if="showModuleIndex === 2"></VisualizationModule>
    <SimilarCaseModule v-show="showModuleIndex === 3"></SimilarCaseModule>
    <InstrumentModule v-show="showModuleIndex === 4"></InstrumentModule>
    <LegalSearchOut v-show="showModuleIndex === 5"></LegalSearchOut>
    <SimilarCaseSearch v-show="showModuleIndex === 6"></SimilarCaseSearch>
    <AIgraph v-show="showModuleIndex === 7"></AIgraph>
    <ClientOnly>
      <!-- <AIchat></AIchat> -->
      <AIchatNew></AIchatNew>
    </ClientOnly>
  </div>
</template>
<script setup lang="ts">
import type { OcrDataItem } from "~/types/ocrData";
import { useApis } from "#imports";
import { useEncryption } from "~/utils/encryption";
const { showModuleIndex } = useModuleShow();
const { encode, decode } = useEncryption();
const { getOcrDataByStep } = useApis();
const route = useRoute();
const caseId = decode(route.query.id as string);
// const caseId = route.query.caseId as string;
const ocrDataGet = ref<OcrDataItem[]>();

const totalPages = ref<number>(1);
const ocrContent = ref<string>("");
const positionContent = ref<string>("");
const summaryContent = ref<string>("");
const fileIsChange = ref<boolean>(false);
const getOcrDataFunc = async () => {
  try {
    const response = await getOcrDataByStep(Number(caseId), "1.1");
    ocrDataGet.value = response.data.data.ocr_data;
    if (ocrDataGet.value?.length) {
      totalPages.value =
        ocrDataGet.value[ocrDataGet.value?.length - 1].结束页 + 1;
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
.case-title {
  font-size: 1.25rem;
  font-weight: 400;
  display: flex;
  gap: 3rem;
  margin: 0 1rem;
}
.fileModule-container {
  width: 100%;
  height: 94%;
  display: flex;
  justify-content: center;
  gap: 0.5%;
}
</style>
