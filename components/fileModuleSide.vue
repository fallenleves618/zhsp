<template>
    <div class="fileMouduleSide-container">
        <div class="btn-container">
            <v-btn-group
                class="btn-style-out"
                variant="text"
                v-for="(item, index) in modulesList"
            >
                <v-btn
                    block
                    size="x-large"
                    :prepend-icon="item.icon"
                    :class="activeBtn === index ? 'btn-active' : ''"
                    @click="selectModule(index)"
                >
                    <template #default>
                        <span class="btn-title">{{ item.name }}</span></template
                    >
                </v-btn>
            </v-btn-group>
            <v-card v-show="isToUpload">
                <v-card-text>
                    上传的文件中找不到起诉意见书/提请批准逮捕书，请点击下方按钮上传文书或包含该文书的案卷
                    或退出后重新全部上传
                </v-card-text>
            </v-card>
            <v-btn
                @click="showUploadDialog"
                v-show="isToUpload"
                :active="showUpload"
                :ripple="false"
                prepend-icon="mdi-plus-circle-outline"
                size="x-large"
                block
                color="red"
                rounded="lg"
                >断点续传</v-btn
            >
        </div>
        <v-dialog width="35%" height="70%" v-model="showUpload">
            <v-card :loading="isUpload">
                <template #title> 抱歉, 阅读识别失败</template>
                <template #append>
                    <v-icon @click="showUploadDialog">mdi-close</v-icon>
                </template>

                <div
                    style="
                        position: relative;
                        width: 90%;
                        margin: 0 auto;
                        height: 70%;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: start;
                        background-color: #f9fafc;
                        border-radius: 5px;
                        border: 1px solid #e6e7eb;
                    "
                    :style="{
                        cursor: isUpload ? 'not-allowed' : 'default',
                        pointerEvents: isUpload ? 'none' : 'auto',
                    }"
                >
                    <p style="color: #999999; margin-top: 0.5rem">
                        只能上传doc/docx文件或PDF文件, 可上多个文件
                    </p>
                    <!-- 预览已上传的文件 -->
                    <div
                        style="
                            width: 95%;
                            display: flex;
                            gap: 0.25rem;
                            flex-wrap: wrap;
                            overflow: auto;
                            height: 40%;
                        "
                    >
                        <v-chip
                            v-for="(file, index) in fileList"
                            :key="file.name"
                            closable
                            @click:close="removeFile(index)"
                        >
                            {{ file.name }}
                        </v-chip>
                    </div>
                    <!-- 拖拽上传区域 -->
                    <div
                        style="
                            position: absolute;
                            height: 45%;
                            width: 95%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            background-color: #ffff;
                            border-radius: 5px;
                            border: 1px solid #e6e7eb;
                            bottom: 0.75rem;
                        "
                    >
                        <div
                            style="
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                justify-content: center;
                            "
                            @click="triggerUpload"
                            @dragover.prevent="onDragOver"
                            @dragleave="onDragLeave"
                            @drop.prevent="onDrop"
                        >
                            <v-icon size="60" color="secondary"
                                >mdi-cloud-upload</v-icon
                            >
                            <p style="color: #999999">
                                点击图标或拖拽文件到这里上传
                            </p>
                            <p style="color: #000000">
                                上传的文件中找不到起诉意见书/提请批准逮捕书
                            </p>
                            <p>请在此补充上传文书或包含该文书的案卷</p>
                            <p>或退出后重新全部上传</p>
                            <p style="color: #000000">
                                （文件中需要含有起诉意见书或提请批准逮捕书）
                            </p>
                        </div>

                        <!-- 隐藏的 v-file-input -->
                        <v-file-input
                            ref="fileInput"
                            v-model="files"
                            accept=".doc,.docx,.pdf"
                            multiple
                            style="display: none"
                            @update:model-value="handleFileChange"
                        ></v-file-input>
                    </div>
                </div>

                <v-card-actions class="d-flex justify-center">
                    <v-btn
                        :ripple="false"
                        :style="
                            !showUpload
                                ? 'background-color: #66B7FD; color: white;'
                                : ''
                        "
                        @click="cancelUploadFiles"
                        width="30%"
                        size="large"
                        variant="outlined"
                        rounded="lg"
                        >终止上传</v-btn
                    >
                    <v-btn
                        @click="uploadFilesFunc"
                        :loading="isUpload"
                        :ripple="false"
                        width="30%"
                        size="large"
                        variant="outlined"
                        rounded="lg"
                        :style="
                            !showUpload
                                ? 'background-color: #66B7FD; color: white;'
                                : ''
                        "
                        >添加</v-btn
                    >
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>
<script setup lang="ts">
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const { uploadContinue } = useApis();
type moduleItem = {
    id: number;
    name: string;
    icon: string;
};
import { useEncryption } from "~/utils/encryption";
const { encode, decode } = useEncryption();
// const route = useRoute();
const route = useRoute();
const queryIsUpload = ref(decode(route.query.isUpload as string));
// console.log("queryIsUpload", queryIsUpload.value);
const isToUpload = ref<boolean>(Boolean(Number(queryIsUpload.value)));
const activeBtn = ref<number>(0);
const modulesList = ref<moduleItem[]>([
    {
        id: 1,
        name: "阅读",
        icon: "mdi-book-open-page-variant-outline",
    },
    {
        id: 2,
        name: "分析",
        icon: "mdi-table-search",
    },
    {
        id: 3,
        name: "可视化",
        icon: "mdi-finance",
    },
    {
        id: 4,
        name: "类案",
        icon: "mdi-file-document-outline",
    },
    {
        id: 5,
        name: "文书",
        icon: "mdi-file-document-multiple-outline",
    },
    {
        id: 6,
        name: "法律检索",
        icon: "mdi-clipboard-search-outline",
    },
    {
        id: 7,
        name: "类案检索",
        icon: "mdi-credit-card-search-outline",
    },
    {
        id: 8,
        name: "AI制表",
        icon: "mdi-table-edit",
    },
]);

const { getShowModuleIndex } = useModuleShow();
const selectModule = (index: number) => {
    // 使动画丝滑
    setTimeout(() => {
        activeBtn.value = index;
        getShowModuleIndex(index);
    }, 100);
};

const controller = ref<AbortController | null>(null);
const showUpload = ref<boolean>(false);
const isUpload = ref<boolean>(false);

const showUploadDialog = () => {
    showUpload.value = !showUpload.value;
};

// 选中的文件列表
const files = ref<File[] | null>(null);
const fileInput = ref<InstanceType<typeof HTMLInputElement> | null>(null);
const fileList = ref<File[]>([]);
const isDragging = ref<boolean>(false);

// 触发 v-file-input
const triggerUpload = () => {
    fileInput.value?.click();
};

// 处理文件选择
const handleFileChange = () => {
    if (files.value) {
        fileList.value = [...fileList.value, ...files.value];
    }
};

// 移除文件
const removeFile = (index: number) => {
    fileList.value.splice(index, 1);
};

// 拖拽文件事件
const onDragOver = () => {
    isDragging.value = true;
};
const onDragLeave = () => {
    isDragging.value = false;
};
const onDrop = (event: DragEvent) => {
    isDragging.value = false;
    if (event.dataTransfer?.files) {
        fileList.value = [
            ...fileList.value,
            ...Array.from(event.dataTransfer.files),
        ];
    }
};
const caseId = decode(route.query.id as string);
// const caseId = route.query.id as string;
console.log("caseId", caseId);
// const decodeCaseId = decode(caseId);
// console.log('decodeCaseId', decodeCaseId)
const uploadFilesFunc = async () => {
    if (fileList.value.length) {
        const formData = new FormData();
        fileList.value.forEach((file) => {
            formData.append("files", file);
        });
        // const decodeCaseId = decode(caseId);
        formData.append("case_id", caseId);
        isUpload.value = true;
        try {
            controller.value = new AbortController();
            const signal = controller.value.signal;
            const response = await uploadContinue(formData, signal);
            if (response?.data?.case_id) {
                // showSnackbar({
                //     message: `文件补充上传成功`,
                //     type: "success",
                //     duration: 2000,
                // });
                $toast.success("文件补充上传成功");
            } else {
                // showSnackbar({
                //     message: "文件补充上传成功, 正在排队",
                //     type: "success",
                //     duration: 2000,
                // });
                $toast.success("文件补充上传成功, 正在排队");
            }
        } catch (e: any) {
            if (e.name === "CanceledError") {
                // showSnackbar({
                //     message: "文件补充上传取消",
                //     type: "info",
                //     duration: 2000,
                // });
                $toast.info("文件补充上传取消");
                console.error("mainDashSide.vue: uploadContinue", e.name);
            } else {
                // showSnackbar({
                //     message: "文件补充上传失败",
                //     type: "error",
                //     duration: 2000,
                // });
                $toast.error("文件补充上传失败");
                console.error("mainDashSide.vue: uploadContinue", e);
            }
        }
        isUpload.value = false;
        fileList.value = [];
        files.value = null;
        fileInput.value = null;
        controller.value = null;
    }
};

const cancelUploadFiles = () => {
    if (!controller.value) {
        return;
    }
    controller.value.abort();
};
</script>
<style lang="scss" scoped>
.fileMouduleSide-container {
    width: 100%;
    height: 100%;
    @include flex-column-center-start;
    margin-top: 2rem;
    .btn-container {
        @include flex-column-center-start;
        gap: 1rem;
        width: 80%;
        .btn-style-out {
            width: 100%;
            .btn-title {
                @include module-title;
            }
            .btn-active {
                background: linear-gradient(to left top, #8bd5ec, #4298ee);
                color: white;
            }
        }
    }
}
</style>
