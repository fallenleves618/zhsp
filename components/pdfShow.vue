<template>
  <div ref="pdfShowContainer" class="pdfShow-container">
    <v-card width="100%" height="100%" class="pdf-card-out">
      <v-app-bar height="5%" absolute elevation="1">
        <template #prepend>
          <v-app-bar-nav-icon @click="menuShow = !menuShow">
          </v-app-bar-nav-icon>
          <span>目录</span>
        </template>
        <template #append>
          <div v-if="evidenceLists?.length">
            <span style="margin-left: 1rem">第{{ startPage + 1 }}处: </span>
            <span>共{{ evidenceLists.length }}处相关信息</span>
            <v-btn icon="mdi-arrow-left-bold" @click="scrollToLeft"> </v-btn>
            <v-btn icon="mdi-arrow-right-bold" @click="scrollToRight"> </v-btn>
          </div>
        </template>
      </v-app-bar>
      <v-navigation-drawer
        :width="navigationWidth"
        style="top: 5%; height: 95%"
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
              :value="contentItem['起始页']"
              :title="contentItem.dir_name"
              @click="scrollTo(contentItem['起始页'])"
            ></v-list-item>
          </v-list-group>
        </v-list>
      </v-navigation-drawer>
      <div class="pdf-out">
        <div class="pdf-in">
          <div ref="pdfOutContainerRef" class="pdf-out-container">
            <!-- 每一页的渲染占位符 -->
            <div
              v-for="renderId in totalPages"
              :id="'placeholder-' + String(renderId - 1)"
              :key="renderId - 1"
              :style="{
                width: 'calc(100% - 10px)',
                height: pageHeights[renderId - 1]
                  ? `${pageHeights[renderId - 1]}px`
                  : '90%',
                margin: '10px 0',
                backgroundColor: 'white',
              }"
            >
              <!-- 每页 pdf 的渲染 canvas -->
              <canvas :id="'canvas-' + String(renderId - 1)"></canvas>
            </div>
          </div>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import type { OcrDataItem, ContentType } from "~/types/ocrData";
// <<<<<<< HEAD
// import { useApis } from "#imports";
// // @ts-ignore
// import { getDocument, type PDFPageProxy } from "pdfjs-dist";
// import { useSnackbar } from "#imports";
import { useEncryption } from "~/utils/encryption";
const { encode, decode } = useEncryption();
// const { showSnackbar } = useSnackbar();
// =======
import { useRenderPdf } from "~/composables/useRenderPdf";

// >>>>>>> dev-ych
const { evidenceLists } = useEvidenceLists();
const menuShow = ref<boolean>(false);
const route = useRoute();
const caseId = decode(route.query.id as string);

interface Props {
  ocrData: OcrDataItem[] | undefined;
  totalPages: number;
}

const props = defineProps<Props>();
const emit = defineEmits(["updateMenuItem"]);
// 当前激活的item
const defaultActived = ref<number[]>([]);
const pdfShowContainer = ref<HTMLDivElement | null>();
const navigationWidth = ref<number>(0);
const totalPages = toRef(props, "totalPages");

// const dbName = "pdfDataBase";
// const storeName = "pdfStore";
// const dbUtil = new indexedDBUtil(dbName, storeName);

const startPage = ref<number>(0); // 默认分析最开始是数组第一个
// <<<<<<< HEAD
// // const getOcrPdf = async () => {
// //   try {
// //     if (caseId) {
// //       const response = await getFile(
// //         caseId.toString(),
// //         "1.1",
// //         "file_names",
// //         `${caseId}-all.pdf`,
// //         "arraybuffer"
// //       );
// //       let pdfBuffer = response.data;
// //       await dbUtil.storeFile(caseId.toString(), pdfBuffer);
// //       console.log("存储pdf成功");
// //       pdfBuffer = null;
// //       await startRenderPDF();
// //     }
// //   } catch (e) {
// //     console.error("fileModules.vue: getFile", e);
// //   }
// // };
// // const startRenderPDF = async () => {
// //   try {
// //     if (caseId) {
// //       let PDFBuffer: ArrayBuffer | null = await dbUtil.getFile(
// //         caseId.toString()
// //       );
// //       if (PDFBuffer) {
// //         await renderPDF(PDFBuffer);
// //       }
// //       PDFBuffer = null;
// //     }
// //   } catch (e) {
// //     console.error("startRenderPDF", e);
// //   }
// // };
// watch(
//   () => props.totalPages,
//   () => {
//     getOcrPdf();
//   }
// );
// const abortController = new AbortController();
// const runtimeConfig = useRuntimeConfig();
// const getOcrPdf = async () => {
//   const {signal} = abortController;
//   try {
//     if (caseId) {
//       const batchSize = 15; // 每次加载15页
//       const delayTime = 4000;
//       defaultActived.value = [0];
//       for (
//         let batchStart = 0;
//         batchStart <= props.totalPages;
//         batchStart += batchSize
//       ) {
//         if (signal.aborted) {
//           break;
//         }
//         const batchEnd = Math.min(batchStart + batchSize - 1, props.totalPages);
//         let renderTasks = [];
//         for (let i = batchStart; i <= batchEnd; i++) {
//           if (signal.aborted) {
//             break;
//           }
//           const pdf = await getDocument({
//             url: `${runtimeConfig.public.commonAlgorithmEndUrl}/run-all/get-file?id=${caseId}&step=1.1&file_key=file_names&file_name=${i}.pdf`,
//             cMapUrl: `${runtimeConfig.app.baseURL}pdfjs/cmaps/`,
//             useSystemFonts: false,
//           }).promise;
//           canvasIds.value.push(i.toString());
//           const renderTask = renderPdfPage(pdf, i, signal)
//           // const renderTask = (async () => {
//           //   let page: PDFPageProxy | null = await pdf.getPage(1);
//           //   const containerWidth = pdfOutContainerRef.value?.clientWidth;
//           //   const viewportPDF = page.getViewport({ scale: 1 });
//           //   // console.log(containerWidth);
//           //   if (containerWidth) {
//           //     const scale = (containerWidth - 10) / viewportPDF.width;
//           //     const viewport = page.getViewport({ scale });
//           //     const canvas = document.getElementById(
//           //       i.toString()
//           //     ) as HTMLCanvasElement;
//           //     if (canvas) {
//           //       canvas.width = viewport.width;
//           //       canvas.height = viewport.height;
//           //       let context = canvas.getContext("2d");
//           //       if (context) {
//           //         await page.render({ canvasContext: context, viewport })
//           //           .promise;
//           //       }
//           //       context = null;
//           //       page.cleanup();
//           //     }
//           //   }
//           // })();
//           renderTasks.push(renderTask);
//         }
//         await Promise.all(renderTasks);
//         renderTasks = [];
//         if (batchEnd < props.totalPages && !signal.aborted) {
//           await new Promise((resolve) => setTimeout(resolve, delayTime));
//         }
//       }
//     }
//   } catch (e:any) {
//     if (e.name === "AbortError`") {
//       console.log('pdf loading aborted')
//     }
//     else {
//     console.error("getOcrPdf.vue: getFile", e);
//     }
//   } finally {
//     abortController.abort()
//   }
// };

// const renderPdfPage = async (pdf:PDFDocumentProxy, pageNumber:number, signal:AbortSignal) => {
//   try {
//     if (signal.aborted) {
//       return;
//     }
//     const page = await pdf.getPage(1);
//     const containerWidth = pdfOutContainerRef.value?.clientWidth;
//     const viewportPDF = page.getViewport({ scale: 1 });

//     if (containerWidth) {
//       const scale = (containerWidth - 10) / viewportPDF.width;
//       const viewport = page.getViewport({ scale });
//       const canvas = document.getElementById(pageNumber.toString()) as HTMLCanvasElement;

//       if (canvas) {
//         canvas.width = viewport.width;
//         canvas.height = viewport.height;
//         const context = canvas.getContext("2d");

//         if (context) {
//           await page.render({ canvasContext: context, viewport }).promise;
//         }

//         page.cleanup();
//       }
//     }
//   } finally {
//     // 销毁 pdf 对象以释放内存
//     pdf.destroy();
//   }
// };
// // const renderPDF = async (arrayBuffer: ArrayBuffer) => {
// //   try {
// //     const pdf = await getDocument({
// //       data: arrayBuffer,
// //       cMapUrl: `${runtimeConfig.app.baseURL}/pdfjs/cmaps/`,
// //       useSystemFonts: false,
// //     }).promise;
// //     const totalPages = pdf.numPages;
// //     const batchSize = 10; // 每次加载15页
// //     const delayTime = 5000;
// //     defaultActived.value = [0];
// //     for (
// //       let batchStart = 1;
// //       batchStart <= totalPages;
// //       batchStart += batchSize
// //     ) {
// //       const batchEnd = Math.min(batchStart + batchSize - 1, totalPages);
// //       let renderTasks = [];
// //       for (let i = batchStart; i <= batchEnd; i++) {
// //         canvasIds.value.push(i.toString());
// //         const renderTask = (async () => {
// //           let page: PDFPageProxy | null = await pdf.getPage(i);
// //           const containerWidth = pdfOutContainerRef.value?.clientWidth;
// //           const viewportPDF = page.getViewport({ scale: 1 });
// //           // console.log(containerWidth);
// //           if (containerWidth) {
// //             const scale = (containerWidth - 10) / viewportPDF.width;
// //             const viewport = page.getViewport({ scale });
// //             const canvas = document.getElementById(
// //               i.toString()
// //             ) as HTMLCanvasElement;
// //             if (canvas) {
// //               canvas.width = viewport.width;
// //               canvas.height = viewport.height;
// //               let context = canvas.getContext("2d");
// //               if (context) {
// //                 await page.render({ canvasContext: context, viewport }).promise;
// //               }
// //               context = null;
// //               page.cleanup();
// //             }
// //           }
// //         })();

// //         renderTasks.push(renderTask);
// //       }
// //       await Promise.all(renderTasks);
// //       renderTasks = [];
// //       if (batchEnd < totalPages) {
// //         await new Promise((resolve) => setTimeout(resolve, delayTime));
// //       }
// //     }

// //     await pdf.destroy();
// //   } catch (e) {
// //     console.error("renderPDF", e);
// //   }
// // };

// // 根据pageId滚动
// const scrollTo = (pageId: number) => {
//   const canvas = document.getElementById(pageId.toString());
//   if (pdfOutContainerRef.value && canvas) {
//     const y =
//       canvas.getBoundingClientRect().top -
//       pdfOutContainerRef.value.getBoundingClientRect().top +
//       pdfOutContainerRef.value.scrollTop +
//       10;
//     pdfOutContainerRef.value.scrollTo({
//       top: y,
//       behavior: "smooth",
//     });
//   } else if (!canvas) {
//     showSnackbar({
//       message: "pdf正在加载中",
//       type: "info",
//     });
//     return;
//   }
// };

// const pdfOutContainerRef = ref<HTMLDivElement>();

// // @ts-ignore
// import  debounce  from 'lodash.debounce'
// import type { PDFDocumentProxy } from "pdfjs-dist/types/src/display/api";
// // 根据滚动获取当前显示的页
// const getCurrentPage = () => {
//   let left = 0;
//   let right = canvasIds.value.length - 1;
//   let currentPage = null;
//   const containerTop = pdfOutContainerRef.value?.getBoundingClientRect().top;
//   while (left <= right) {
//     const mid = Math.floor((left + right) / 2);
//     const midTop =
//       pdfOutContainerRef.value?.children[mid].getBoundingClientRect().top;
//     const midBottom =
//       pdfOutContainerRef.value?.children[mid].getBoundingClientRect().bottom;

//     // console.log("midTop", midTop);
//     // console.log("midBottom", midBottom);
//     // console.log("containerTop", containerTop);
//     if (midTop && containerTop && midBottom) {
//       if (midTop - 200 <= containerTop && midBottom - 200 >= containerTop) {
//         currentPage = canvasIds.value[mid];
//         right = mid - 1;
//       } else if (midTop - 200 >= containerTop) {
//         right = mid - 1;
//       } else {
//         left = mid + 1;
//       }
//     }
//   }
//   if (currentPage) {
//     setActiveMenu(Number(currentPage));
//     // defaultActived.value = [Number(currentPage) - 1];
//     // console.log("defautActived", defaultActived.value);
//   }
// };
// const debounceGetCurrentPage = debounce(() => {
//   getCurrentPage()
//   // console.log('test')
// }, 200)
// =======

const runtimeConfig = useRuntimeConfig();
const pdfOutContainerRef = ref<HTMLDivElement>();

const { currentPage, pageHeights, scrollTo } = useRenderPdf({
  caseId: String(caseId),
  totalPages: totalPages,
  runtimeConfig: runtimeConfig,
  containerRef: pdfOutContainerRef,
});
// >>>>>>> dev-ych

// 设置激活目录
const setActiveMenu = (pageId: number) => {
  props.ocrData?.forEach((ocrDataItem) => {
    const find = ocrDataItem.content.find((item) => {
      return item["起始页"] <= pageId && item["结束页"] >= pageId;
    });
    if (find) {
      defaultActived.value = [find["起始页"]];
      return;
    }
  });
};

watch(
  () => currentPage.value,
  (newVal) => {
    setActiveMenu(newVal);
  }
);

//跳转左边和右边
const scrollToLeft = () => {
  if (startPage.value - 1 < 0) {
    startPage.value = evidenceLists.value.length - 1;
  } else {
    startPage.value--;
  }
  // console.log(
  //   "evidenceTo",
  //   evidenceLists.value[startPage.value].start_page + 1
  // );
  scrollTo(evidenceLists.value[startPage.value].start_page);
  // scrollTo(startPage.value - 1 < 0 ? evidenceLists.value.length - 1 : startPage.value - 1)
  // startPage.value-- < 0 ? evidenceLists.value.length - 1 : startPage.value - 1;
};

const scrollToRight = () => {
  if (startPage.value + 1 >= evidenceLists.value.length) {
    startPage.value = 0;
  } else {
    startPage.value++;
  }
  // console.log("evidenceTo", evidenceLists.value[startPage.value].start_page);
  scrollTo(evidenceLists.value[startPage.value].start_page);
  // scrollTo(startPage.value + 1 > evidenceLists.value.length - 1 ? 0 :startPage.value + 1);
  // (startPage.value ++) % (evidenceLists.value.length - 1)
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
//监听仓库里的evidence
watch(
  () => [...evidenceLists.value],
  async (newList) => {
    if (newList.length === 0) return;

    // await nextTick();

    const lastEvidence = newList[0];
    if (lastEvidence?.start_page) {
      scrollTo(lastEvidence.start_page);
    }
  }
  // { deep: true }
);
// const cleanupPDF = () => {
// abortController.abort()
// canvasIds.value.forEach((id) => {
//     const canvas = document.getElementById(id) as HTMLCanvasElement;
//     if (canvas) {
//       const ctx = canvas.getContext("2d");
//       if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
//       canvas.remove(); // 彻底移除 Canvas
//     }
//   });

//   canvasIds.value = [];
// }
onMounted(() => {
  setActiveMenu(0);
});
// <<<<<<< HEAD
// onUnmounted(() => {
//   cleanupPDF()

//   // console.log('teststststs')
// })
// =======

// >>>>>>> dev-ych
</script>
<style scoped lang="scss">
.pdfShow-container {
  @include module-container;

  .pdf-card-out {
    position: relative;

    .card-item-in {
      width: 100%;
      height: 94%;
      margin-top: 6%;
      display: flex;
      flex-direction: column;
      overflow: auto;
    }

    .pdf-out {
      height: 100%;
      width: 100%;
      .pdf-in {
        width: 95%;
        height: 98%;
        margin: auto;
        overflow: auto;
        background-color: #eff1f8;
        .pdf-out-container {
          background-color: #eff1f8;
          margin: 7% auto 0;
          width: 96%;
          height: 93%;
          overflow: auto;
        }
      }
    }
  }

  .btn-active {
    background: linear-gradient(to left top, #8bd5ec, #4298ee);
    color: white;
  }
}
</style>
