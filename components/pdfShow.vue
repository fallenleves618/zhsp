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
                        <span style="margin-left: 1rem"
                            >第{{ startPage + 1 }}处:
                        </span>
                        <span>共{{ evidenceLists.length }}处相关信息</span>
                        <v-btn icon="mdi-arrow-left-bold" @click="scrollToLeft">
                        </v-btn>
                        <v-btn
                            icon="mdi-arrow-right-bold"
                            @click="scrollToRight"
                        >
                        </v-btn>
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
                            <canvas
                                :id="'canvas-' + String(renderId - 1)"
                            ></canvas>
                        </div>
                    </div>
                </div>
            </div>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
import type { OcrDataItem, ContentType } from "~/types/ocrData";
import { useEncryption } from "~/utils/encryption";
const { encode, decode } = useEncryption();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
import { useRenderPdf } from "~/composables/useRenderPdf";
// @ts-ignore
import debounce from "lodash.debounce";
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

const startPage = ref<number>(0); // 默认分析最开始是数组第一个
const runtimeConfig = useRuntimeConfig();
const pdfOutContainerRef = ref<HTMLDivElement>();
// const currentPage = ref<number>(0);
const { currentPage, pageHeights, scrollTo } = useRenderPdf({
    caseId: String(caseId),
    totalPages: totalPages,
    runtimeConfig: runtimeConfig,
    containerRef: pdfOutContainerRef,
});
// const scrollTo = (pageId: number) => {};

// 设置激活目录
const setActiveMenu = debounce((pageId: number) => {
    props.ocrData?.forEach((ocrDataItem) => {
        const find = ocrDataItem.content.find((item) => {
            return item["起始页"] <= pageId && item["结束页"] >= pageId;
        });
        if (find) {
            // console.log("setActiveMenu", find["起始页"]);
            defaultActived.value = [find["起始页"]];
            return;
        }
    });
}, 200);

watch(
    () => currentPage.value,
    (newVal) => {
        // console.log("currentPage", newVal);
        setActiveMenu(newVal);
    },
);

//跳转左边和右边
const scrollToLeft = () => {
    if (startPage.value - 1 < 0) {
        startPage.value = evidenceLists.value.length - 1;
    } else {
        startPage.value--;
    }
    scrollTo(evidenceLists.value[startPage.value].start_page);
};

const scrollToRight = () => {
    if (startPage.value + 1 >= evidenceLists.value.length) {
        startPage.value = 0;
    } else {
        startPage.value++;
    }
    scrollTo(evidenceLists.value[startPage.value].start_page);
};
watch(
    () => defaultActived.value,
    (newVal) => {
        // console.log("defaultActive", newVal);
        emit("updateMenuItem", newVal[0]);
    },
);
// 调整抽屉目录的宽度
watch(
    () => pdfShowContainer.value?.clientWidth,
    (newVal) => {
        if (newVal) {
            navigationWidth.value = newVal * 0.8;
        }
    },
);
//监听仓库里的evidence
watch(
    () => [...evidenceLists.value],
    async (newList) => {
        if (newList.length === 0) return;

        const lastEvidence = newList[0];
        if (lastEvidence?.start_page) {
            scrollTo(lastEvidence.start_page);
        }
    },
);
onMounted(() => {
    setActiveMenu(0);
    // console.log( props.totalPages);
});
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
