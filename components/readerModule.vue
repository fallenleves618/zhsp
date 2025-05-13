<template>
    <div class="readerModule-container">
        <v-card width="100%" height="50%" rounded="sm">
            <v-card-title class="card-title">
                <v-icon> mdi-text-box-outline </v-icon>
                <span class="module-title"> 文件原件内容识别 </span>
            </v-card-title>
            <v-card-text
                class="card-item-text"
                style="background-color: rgb(242, 245, 253)"
            >
                {{ ocrContent }}
            </v-card-text>
            <v-card-actions class="card-actions">
                <span>{{ positionContent }}</span>
                <v-btn
                    prepend-icon="mdi-content-copy"
                    variant="text"
                    @click="copyText(ocrContent)"
                    >复制</v-btn
                >
            </v-card-actions>
        </v-card>
        <v-card width="100%" height="50%" rounded="sm">
            <v-card-title class="card-title">
                <v-icon> mdi-text-box-multiple-outline </v-icon>
                <span class="module-title"> 内容小结 </span>
                <span class="module-title" style="color: #999">
                    {{ fileIsChange ? "-已修改" : "" }}</span
                >
            </v-card-title>
            <v-card-item ref="cardItemRef" class="card-item-text">
                <v-textarea
                    :readonly="summaryDisable || updataLoading"
                    rows="10"
                    variant="outlined"
                    v-model="ocrContentGet"
                ></v-textarea>
            </v-card-item>
            <v-card-actions class="card-actions-summary">
                <div style="display: flex; justify-content: flex-end; gap: 8%">
                    <v-btn
                        color="#999"
                        variant="text"
                        @click="copyText(ocrContentGet)"
                        prepend-icon="mdi-content-copy"
                        >复制</v-btn
                    >
                    <v-btn
                        prepend-icon="mdi-file-edit-outline"
                        color="secondary"
                        :loading="updataLoading"
                        variant="flat"
                        @click="startModify"
                        >{{ summaryDisable ? "修改" : "取消" }}</v-btn
                    >
                    <v-btn
                        color="secondary"
                        variant="flat"
                        prepend-icon="mdi-upload"
                        :loading="updataLoading"
                        :disabled="summaryDisable"
                        @click="modifySummary"
                        >提交</v-btn
                    >
                </div>
            </v-card-actions>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
import { useEncryption } from "~/utils/encryption";
import { useSnackbar, useApis } from "#imports";
import type { OcrDataItem } from "~/types/ocrData";
const { showSnackbar } = useSnackbar();
const { editOcrResult, getOcrDataByStep } = useApis();
const { decode, encode } = useEncryption();
interface props {
    ocrContent: string;
    summaryContent: string;
    positionContent: string;
    fileIsChange: boolean;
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
    },
);

watch(
    () => props.summaryContent,
    () => {
        summaryDisable.value = true;
    },
);

const route = useRoute();
const caseId = decode(route.query.id as string);
// const copyText = (text: string) => {
//   try {
//     navigator.clipboard.writeText(text);
//     showSnackbar({
//       message: "复制成功",
//       type: "success",
//     });
//   } catch (e) {
//     console.error("readerModule.vue: copyText", e);
//   }
// };
const copyText = (text: string) => {
    try {
        // console.log('test',navigator.clipboard)
        // navigator.clipboard.writeText(text)
        // 创建一个临时的 textarea 元素
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);

        // 选中文本并执行复制
        textarea.select();
        const success = document.execCommand("copy");

        // 移除临时元素
        document.body.removeChild(textarea);

        // 根据复制结果显示消息
        if (success) {
            console.log("Text copied to clipboard");
            showSnackbar({
                message: "复制成功",
                type: "success",
            });
        } else {
            throw new Error("Failed to copy text");
        }
    } catch (e) {
        console.error("analyzeModule.vue: copyText", e);
        showSnackbar({
            message: "复制失败，请手动复制",
            type: "error",
        });
    }
};
const startModify = () => {
    summaryDisable.value = !summaryDisable.value;
};

const updataLoading = ref<boolean>(false);
// const { getNewMenu } = useMenuUpdate();
const emit = defineEmits(["updateMenu"]);
const ocrData = ref<OcrDataItem[]>([]);
const modifySummary = async () => {
    if (ocrContentCopy.value === ocrContentGet.value) {
        return;
    }
    try {
        updataLoading.value = true;
        const resposeOcr = await getOcrDataByStep(Number(caseId), "1.1");
        let Data = resposeOcr.data;
        ocrData.value = Data.data.ocr_data;
        let indexOcr = 0;
        let indexContent = 0;
        let found = false;
        for (
            indexOcr = 0;
            indexOcr < ocrData.value.length && !found;
            indexOcr++
        ) {
            for (
                indexContent = 0;
                indexContent < ocrData.value[indexOcr].content.length;
                indexContent++
            ) {
                if (
                    ocrData.value[indexOcr].content[indexContent].summary ===
                    ocrContentCopy.value
                ) {
                    ocrData.value[indexOcr].content[indexContent].summary =
                        ocrContentGet.value;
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
        ocrData.value[indexOcr - 1].content[indexContent].isChanged = true;
        const respose = await editOcrResult(caseId, "1.1", Data);
        // console.log("indexOcr", indexOcr);
        // console.log("indexContent", indexContent);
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
        //display: flex;
        //justify-content: space-between;
        .module-title {
            @include module-title;
        }
    }
    .card-item-text {
        width: 95%;
        height: 75%;
        margin: auto;
        border-radius: 0.5rem;
        white-space: pre-line; /* 处理 \n 为换行 */
        font-size: 1rem;
        overflow: auto;
    }
    .card-actions {
        display: flex;
        justify-content: center;
        color: #999;
    }
    .card-actions-summary {
        display: flex;
        justify-content: flex-end;
        color: #999;
    }
}
</style>
