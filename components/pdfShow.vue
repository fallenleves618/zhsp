<template>
  <div ref="pdfShowContainer" class="pdfShow-container">
    <v-card width="100%" height="100%" class="pdf-card-out">
      <v-app-bar height="5%" absolute elevation="1">
        <template #prepend>
          <v-app-bar-nav-icon
            @click="menuShow = !menuShow"
          ></v-app-bar-nav-icon>
        </template>
      </v-app-bar>
      <v-navigation-drawer
        :width="navigationWidth"
        style="top: 5%"
        temporary
        v-model="menuShow"
        absolute
      >
        <v-list
          activatable
          active-class="btn-active"
          v-model:activated="defaultActived"
        >
          <v-list-group
            :value="ocrDataItem.page"
            :key="index"
            v-for="(ocrDataItem, index) in ocrData"
          >
            <template #activator="{ props }">
              <v-list-item
                prepend-icon="mdi-file"
                v-bind="props"
                :title="ocrDataItem.dossier_name"
              ></v-list-item>
            </template>
            <v-list-item
              v-for="(contentItem, index) in ocrDataItem.content"
              :key="index"
              link
              :value="contentItem.page"
              :title="contentItem.dir_name"
            ></v-list-item>
            <!-- @click="menuActiveItem(contentItem)" -->
          </v-list-group>
        </v-list>
      </v-navigation-drawer>
      <v-card-item class="card-item-in">
        <div v-for="(canvas, index) in canvasRefs" :key="index"></div>
      </v-card-item>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import type { OcrDataItem, ContentType } from "~/types/ocrData";
import { getDocument } from "pdfjs-dist";
const menuShow = ref<boolean>(false);
interface Props {
  ocrData: OcrDataItem[] | undefined;
}
defineProps<Props>();
const emit = defineEmits(["updateMenuItem"]);
// const ocrDataGeted = ref<OcrDataItem[]>([]);

// 当前激活的item
const defaultActived = ref<string[]>([]);
// const menuActiveItem = (item: ContentType) => {
//   console.log(item);
//   setTimeout(() => {
//     console.log("default", defaultActived.value);
//   }, 1000);
// };
const pdfShowContainer = ref<HTMLDivElement | null>();
const navigationWidth = ref<number>(0);
const canvasRefs = ref<HTMLCanvasElement[]>([]);

const renderPDF = async (arrayBuffer: ArrayBuffer) => {
  const pdf = await getDocument({
    data: arrayBuffer,
  }).promise;
  let renderTasks = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const renderTask = (async () => {
      const page = await pdf.getPage(i);
      const scale = 1.5;
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const context = canvas.getContext("2d");

      if (context) {
        await page.render({ canvasContext: context, viewport }).promise;
        canvasRefs.value.push(canvas);
      }
    })();

    renderTasks.push(renderTask);
  }
  await Promise.all(renderTasks);
};
watch(
  () => defaultActived.value,
  (newVal) => {
    emit("updateMenuItem", newVal[0]);
  }
);
// 调整抽屉目录的宽度
watch(
  () => pdfShowContainer.value?.clientWidth,
  (newVal) => {
    if (newVal) {
      navigationWidth.value = newVal * 0.8;
    }
  }
);
</script>
<style scoped lang="scss">
.pdfShow-container {
  @include module-container;
  .pdf-card-out {
    position: relative;
    .card-item-in {
      height: 94%;
      margin-top: 6%;
      display: flex;
      flex-direction: column;
    }
  }
  .btn-active {
    background: linear-gradient(to left top, #8bd5ec, #4298ee);
    color: white;
  }
}
</style>
