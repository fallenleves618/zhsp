<template>
  <div class="readerModule-container">
    <v-card width="100%" height="49.5%">
      <v-card-title class="card-title">
        <span class="module-title"> 内容识别 </span>
        <v-btn color="secondary" variant="flat" @click="copyText(ocrContent)"
          >复制</v-btn
        >
      </v-card-title>
      <v-card-text class="card-item-text">
        {{ ocrContent }}
      </v-card-text>
    </v-card>
    <v-card width="100%" height="49.5%">
      <v-card-title class="card-title">
        <span class="module-title">内容小结 </span>
        <div style="display: flex; justify-content: flex-end; gap: 8%">
          <v-btn
            color="secondary"
            :loading="updataLoading"
            variant="flat"
            @click="startModify"
            >{{ summaryDisable ? "修改" : "取消" }}</v-btn
          >
          <v-btn
            color="secondary"
            variant="flat"
            :loading="updataLoading"
            :disabled="summaryDisable"
            @click="modifySummary"
            >上传</v-btn
          >
          <v-btn
            color="secondary"
            variant="flat"
            @click="copyText(ocrContentGet)"
            >复制</v-btn
          >
        </div>
      </v-card-title>
      <v-card-item ref="cardItemRef" class="card-item-text">
        <v-textarea
          :readonly="summaryDisable || updataLoading"
          style="margin-top: 8%"
          rows="12"
          variant="outlined"
          v-model="ocrContentGet"
        ></v-textarea>
      </v-card-item>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import { useSnackbar, useApis } from "#imports";
import type { OcrDataItem } from "~/types/ocrData";
const { showSnackbar } = useSnackbar();
const { editOcrResult, getOcrDataByStep } = useApis();
interface props {
  ocrContent: string;
  summaryContent: string;
}
const summaryDisable = ref<boolean>(true);
const props = defineProps<props>();
const ocrContentGet = ref<string>("");
const ocrContentCopy = ref<string>("");
watch(
  () => props.summaryContent,
  (newVal: string) => {
    ocrContentGet.value = newVal;
    ocrContentGet.value = ocrContentGet.value.replaceAll("<br>", "\n");
    ocrContentCopy.value = ocrContentGet.value;
  }
);

watch(
  () => props.summaryContent,
  () => {
    summaryDisable.value = true;
  }
);
const route = useRoute();
const caseId = route.query.id as string;
const copyText = (text: string) => {
  try {
    navigator.clipboard.writeText(text);
    showSnackbar({
      message: "复制成功",
      type: "success",
    });
  } catch (e) {
    console.error("readerModule.vue: copyText", e);
  }
};
const startModify = () => {
  summaryDisable.value = !summaryDisable.value;
};

const updataLoading = ref<boolean>(false);
// const { getNewMenu } = useMenuUpdate();
const emit = defineEmits(["updateMenu"]);
const modifySummary = async () => {
  if (ocrContentCopy.value === ocrContentGet.value) {
    return;
  }
  try {
    updataLoading.value = true;
    const resposeOcr = await getOcrDataByStep(Number(caseId), "1.1");
    let Data = resposeOcr.data;
    let ocrData: OcrDataItem[] = Data.data.ocr_data;
    let indexOcr = 0;
    let indexContent = 0;
    let found = false;
    for (indexOcr = 0; indexOcr < ocrData.length && !found; indexOcr++) {
      for (
        indexContent = 0;
        indexContent < ocrData[indexOcr].content.length;
        indexContent++
      ) {
        if (
          ocrData[indexOcr].content[indexContent].summary ===
          ocrContentCopy.value
        ) {
          ocrData[indexOcr].content[indexContent].summary = ocrContentGet.value;
          console.log("indexOcr", indexOcr);
          console.log("indexContent", indexContent);
          found = true;
          break;
          // getNewMenu({
          //   ocrContentGet: ocrContentGet.value,
          //   indexOcr,
          //   indexContent,
          // });
        }
      }
    }
    // console.log("data", Data);
    ocrData[indexOcr - 1].content[indexContent].isChanged = true;
    const respose = await editOcrResult(caseId, "1.1", Data);
    console.log("indexOcr", indexOcr);
    console.log("indexContent", indexContent);
    emit("updateMenu", ocrContentGet.value, (indexOcr -= 1), indexContent);
    // console.log("etst", respose);
    showSnackbar({
      message: "上传修改成功",
      type: "success",
    });
  } catch (e) {
    console.error("readerModule.vue: modifySummary", e);
    showSnackbar({
      message: "修改失败",
      type: "error",
    });
    ocrContentGet.value = ocrContentCopy.value;
  }
  summaryDisable.value = true;
  updataLoading.value = false;
};
</script>
<style scoped lang="scss">
.readerModule-container {
  @include module-container;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .card-title {
    display: flex;
    justify-content: space-between;
    .module-title {
      @include module-title;
    }
  }
  .card-item-text {
    height: 85%;
    white-space: pre-line; /* 处理 \n 为换行 */
    font-size: 1rem;
    overflow: auto;
  }
}
</style>
