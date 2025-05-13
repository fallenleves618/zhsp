<template>
    <div class="mainDashSide-container">
        <div class="btn-container">
            <v-btn
                @click="showUploadDialog"
                :class="{ 'btn-style-active': showUpload }"
                :active="showUpload"
                :ripple="false"
                prepend-icon="mdi-plus-circle-outline"
                size="large"
                block
                variant="outlined"
                rounded="lg"
            >
                新案卷
            </v-btn>
            <v-btn
                size="large"
                block
                active-color="secondary"
                rounded="lg"
                variant="outlined"
            >
                <v-dialog max-width="40%" @after-enter="" activator="parent">
                    <template #default="{ isActive }">
                        <v-card
                            title="按部门受案号导入"
                            prepend-icon="mdi-pencil"
                        >
                            <div class="d-flex flex-column align-sm-center">
                                <v-text-field
                                    :loading="uploadNumLoading"
                                    :disabled="uploadNumLoading"
                                    v-model="uploadNum"
                                    width="80%"
                                    density="compact"
                                    variant="outlined"
                                    label="部门受案号"
                                    prepend-icon="mdi-file-edit"
                                ></v-text-field>
                            </div>
                            <v-card-actions>
                                <v-btn
                                    style="
                                        background: linear-gradient(
                                            to right,
                                            #4298ee,
                                            #8bd5ec
                                        );
                                        color: white;
                                    "
                                    :loading="uploadNumLoading"
                                    min-width="15%"
                                    variant="outlined"
                                    @click="uploadByNumFunc"
                                    >确认</v-btn
                                >
                                <v-btn
                                    min-width="15%"
                                    :loading="uploadNumLoading"
                                    variant="outlined"
                                    @click="isActive.value = false"
                                    >取消</v-btn
                                >
                            </v-card-actions>
                        </v-card>
                    </template>
                </v-dialog>
                系统导入</v-btn
            >
        </div>
        <div class="recent-visits-container">
            <span class="recent-title">近期处理</span>
            <v-card
                hover
                :disabled="RecentCardLoading"
                width="90%"
                v-for="(item, index) in recenttLists"
                :key="index"
                @click="getCurrentCase(item)"
            >
                <template #subtitle>
                    <div>
                        {{ item.case_number }}
                    </div>
                    <div>
                        {{ item.case_reason }}
                    </div>
                </template>
                <template #text>
                    {{ item.case_suspect }}
                </template>
            </v-card>
        </div>
        <v-dialog width="35%" height="70%" v-model="showUpload">
            <v-card :loading="isUpload">
                <template #title> 添加新案卷 </template>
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
                                请确认全部文件上传完成后，再点击开始分析
                            </p>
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
                <v-card-text class="d-flex justify-center">
                    <div v-show="showDelayOption">
                        <p>文件数量超过50, 是否延迟到夜间开始分析</p>
                        <p>晚上开始处理, 明天早上就可以分析完毕</p>
                        <v-checkbox
                            v-model="delay"
                            color="secondary"
                            label="延迟分析"
                        ></v-checkbox>
                    </div>
                </v-card-text>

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
import { useEncryption } from "~/utils/encryption";
import { useSnackbar } from "~/composables/useSnackbar";
import { useApis, useUpdateStatus } from "#imports";
// import urls from 'public/config.json'
const showUpload = ref<boolean>(false);
const isUpload = ref<boolean>(false);
const { getProgress } = useApis();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const { uploadFile, uploadFileByNum } = useApis();
const { recenttLists } = useRecentLists(); // 最近访问
const { decode, encode } = useEncryption();
const controller = ref<AbortController | null>(null);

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

const delay = ref<boolean>(false);
const showDelayOption = ref<boolean>(false);
// 处理文件选择
const handleFileChange = () => {
    if (files.value) {
        fileList.value = [...fileList.value, ...files.value];
    }
    if (files.value?.length && files.value.length >= 50) {
        showDelayOption.value = true;
    } else {
        showDelayOption.value = false;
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

const { setProgersssUpdateStatus } = useUpdateStatus();
const uploadFilesFunc = async () => {
    if (fileList.value.length) {
        const formData = new FormData();
        fileList.value.forEach((file) => {
            formData.append("files", file);
        });
        formData.append("delay", String(Number(delay.value)));
        isUpload.value = true;
        try {
            controller.value = new AbortController();
            const signal = controller.value.signal;
            const response = await uploadFile(formData, signal);
            if (response?.data?.case_id) {
                // showSnackbar({
                //     message: `案卷${response.data["案件编号"]}上传成功, 案卷分析已启动`,
                //     type: "success",
                //     duration: 2000,
                // });
                $toast.success(
                    `案卷${response.data["案件编号"]}上传成功, 案卷分析已启动`,
                );
            } else {
                // showSnackbar({
                //     message: "案卷上传成功, 正在排队",
                //     type: "success",
                //     duration: 2000,
                // });
                $toast.success("案卷上传成功, 正在排队");
            }
            setProgersssUpdateStatus(true);
        } catch (e: any) {
            if (e.name === "CanceledError") {
                // showSnackbar({
                //     message: "案卷上传取消",
                //     type: "info",
                //     duration: 2000,
                // });
                $toast.info("案卷上传取消");
                console.error("mainDashSide.vue: uploadFiles", e.name);
            } else if (e.message === "请求超时，请稍后再试") {
                // showSnackbar({
                //     message: e.message,
                //     type: "error",
                // });
                $toast.error(`${e.message}`);
            } else {
                // showsnackbar({
                //     message: "案卷上传失败",
                //     type: "error",
                //     duration: 2000,
                // });
                $toast.error("案卷上传失败");
                console.error("mainDashSide.vue: uploadFiles", e);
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

const router = useRouter();
const RecentCardLoading = ref<boolean>(false);
const runtime = useRuntimeConfig();
const getCurrentCase = async (item: RecentListItem) => {
    RecentCardLoading.value = true;
    try {
        const response = await getProgress(item.id);
        if (response.data) {
            const result = response.data;
            if (result.status_code === 500) {
                // showSnackbar({
                //     message: result?.error_message,
                //     type: "error",
                // });
                $toast.error(result?.error_message);
                $toast.error(result?.error_message);
            } else if (result.status_code === 505) {
                // showSnackbar({
                //     message: result.error_message,
                //     type: "info",
                // });
                $toast.info(result.error_message);
            }
            if (result.jump_is_ok) {
                // await router.push({
                //   path: "/fileModules",
                //   query: {
                //     id: encode(item.id.toString()),
                //   },
                // });
                let isUpload = 0;
                if (result.status_code === 666) {
                    isUpload = 1;
                }
                const encodeId = encode(item.id.toString());
                const encodeIsUpload = encode(isUpload.toString());
                const url = `${window.location.origin}${runtime.public.appBaseURL}fileModules?id=${encodeId}&isUpload=${encodeIsUpload}`;
                // const url = `${window.location.origin}/fileModules?id=${encodeId}&isUpload=${encodeIsUpload}`;
                console.log("mainDashSide", url);
                window.open(url, "_blank");
            }
        }
    } catch (e) {
        // showSnackbar({
        //     message: `获取案卷${item.case_number}详情失败`,
        //     type: "error",
        // });
        $toast.error(`获取案卷${item.case_number}详情失败`);
        console.log("mainDashboard.vue: getProgerss", e);
    }
    RecentCardLoading.value = false;
};

const uploadNumLoading = ref<boolean>(false);
const uploadNum = ref<string>("");
const uploadByNumFunc = async () => {
    try {
        if (!uploadNum.value) {
            return;
        }
        uploadNumLoading.value = true;
        const response = await uploadFileByNum(uploadNum.value);
        if (response.data) {
            // showSnackbar({
            //     message: "按受案号上传成功",
            //     type: "success",
            // });
            $toast.success("按受案号上传成功");
        }
    } catch (e) {
        console.error("mainDashboard.vue: upladByNumFunc", e);
        // showSnackbar({
        //     message: "按受案号上传失败",
        //     type: "error",
        // });
        $toast.error("按受案号上传失败");
    }
    uploadNumLoading.value = false;
    uploadNum.value = "";
};
</script>
<style lang="scss" scoped>
.btn-style-active {
    background-color: $primary-color;
    color: white;
}
.mainDashSide-container {
    width: 100%;
    height: 100%;
    .btn-container {
        width: 80%;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin: 1rem auto;
    }
    .recent-visits-container {
        @include flex-column-center-start;
        gap: 1rem;
        .recent-title {
            width: 80%;
            margin-top: 1rem;
        }
    }
}
</style>
