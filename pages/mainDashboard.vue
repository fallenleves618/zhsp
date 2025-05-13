<template>
    <div class="mainDashboard-container">
        <v-card class="query-input-container">
            <div class="input-container">
                <v-text-field
                    :loading="queryLoading"
                    :disabled="queryLoading"
                    v-model="queryData.suspect"
                    prepend-icon="mdi-account-search"
                    hide-details="auto"
                    density="compact"
                    variant="outlined"
                    label="嫌疑人姓名"
                    @keydown.enter="queryForCasesFunc(1)"
                ></v-text-field>
            </div>
            <div class="input-container">
                <v-text-field
                    :loading="queryLoading"
                    :disabled="queryLoading"
                    v-model="queryData.reason"
                    prepend-icon="mdi-file-search"
                    hide-details="auto"
                    density="compact"
                    variant="outlined"
                    label="案件关键词"
                    @keydown.enter="queryForCasesFunc(1)"
                ></v-text-field>
            </div>
            <v-menu
                width="auto"
                v-model="menuShow"
                :close-on-content-click="false"
            >
                <template #activator="{ props }">
                    <div class="input-container">
                        <v-text-field
                            v-bind="props"
                            v-model="formattedDate"
                            :clearable="true"
                            prepend-icon="mdi-calendar-range"
                            :loading="queryLoading"
                            :disabled="queryLoading"
                            @click:clear="clearDate"
                            @click="menuShow = true"
                            readonly
                            hide-details="auto"
                            density="compact"
                            variant="outlined"
                            label="日期区间"
                        ></v-text-field>
                    </div>
                </template>
                <v-card>
                    <v-date-picker
                        v-model="dateRange"
                        multiple="range"
                        @update:model-value="handleDateSelect"
                    ></v-date-picker>
                </v-card>
            </v-menu>
            <v-btn
                class="btn-style-active"
                :loading="queryLoading"
                :disabled="queryLoading"
                variant="outlined"
                @click="checkQuery"
                >查询
            </v-btn>
            <v-btn
                v-show="showClearBtn"
                class="btn-style-active"
                :loading="queryLoading"
                :disabled="queryLoading"
                variant="outlined"
                @click="clearQuery"
                >案卷看板
            </v-btn>
        </v-card>
        <v-card
            :disabled="queryLoading"
            height="89%"
            class="table-container"
            title="案卷信息列表"
        >
            <v-divider></v-divider>
            <client-only>
                <v-data-table
                    class="table-style"
                    :loading="queryLoading"
                    v-model:items-per-page="queryData.size"
                    v-model:items-per-page-options="itemPerPage"
                    hide-default-footer
                    fixed-header
                    :headers="tableHeaders"
                    :items="tableDatas"
                >
                    <!-- v-model:page="queryData.page" -->
                    <!-- v-model:items-per-page="queryData.size" -->
                    <template #item.caseNumber="{ item }">
                        {{ item.caseNumber }}
                        <!-- 进度条 -->
                        <v-progress-linear
                            height="10%"
                            rounded
                            :model-value="item.progress"
                            :buffer-value="item.subProgress"
                            :color="item.successed ? 'blue' : 'red'"
                        >
                        </v-progress-linear>
                        {{ item.currentSteps }}
                    </template>
                    <template #loading>
                        <v-skeleton-loader
                            type="table-row@12"
                        ></v-skeleton-loader>
                    </template>
                    <template #item.actions="{ item }">
                        <v-btn
                            color="secondary"
                            variant="text"
                            :loading="caseDetailLoading"
                            :disabled="caseDetailLoading"
                            @click="caseDetailFunc(item)"
                            >详情
                        </v-btn>
                        <v-btn color="secondary" variant="text"
                            >编辑
                            <v-dialog
                                persistent
                                activator="parent"
                                max-width="40%"
                                @after-enter="editCaseEnter(item)"
                            >
                                <template #default="{ isActive }">
                                    <v-card
                                        title="编辑"
                                        prepend-icon="mdi-pencil"
                                    >
                                        <div
                                            class="d-flex flex-column align-sm-center"
                                        >
                                            <v-text-field
                                                :loading="editLoading"
                                                :disabled="editLoading"
                                                v-model="copyInfo.caseNumber"
                                                width="80%"
                                                density="compact"
                                                variant="outlined"
                                                label="案卷编号"
                                                prepend-icon="mdi-file-edit"
                                            ></v-text-field>
                                            <v-text-field
                                                :loading="editLoading"
                                                :disabled="editLoading"
                                                v-model="copyInfo.caseReason"
                                                width="80%"
                                                density="compact"
                                                variant="outlined"
                                                label="案卷名称"
                                                prepend-icon="mdi-folder-edit"
                                            ></v-text-field>
                                            <v-text-field
                                                color="primary"
                                                :loading="editLoading"
                                                :disabled="editLoading"
                                                v-model="copyInfo.caseSuspect"
                                                width="80%"
                                                density="compact"
                                                variant="outlined"
                                                label="嫌疑人"
                                                prepend-icon="mdi-human-edit"
                                            ></v-text-field>
                                        </div>
                                        <v-card-actions>
                                            <v-btn
                                                :loading="editLoading"
                                                min-width="15%"
                                                variant="outlined"
                                                @click="caseEditFunc(item)"
                                                style="
                                                    background: linear-gradient(
                                                        to right,
                                                        #4298ee,
                                                        #8bd5ec
                                                    );
                                                    color: white;
                                                "
                                                >确认
                                            </v-btn>
                                            <v-btn
                                                min-width="15%"
                                                :loading="editLoading"
                                                variant="outlined"
                                                @click="isActive.value = false"
                                                >取消
                                            </v-btn>
                                        </v-card-actions>
                                    </v-card>
                                </template>
                            </v-dialog>
                        </v-btn>
                        <v-btn color="red" variant="text"
                            >删除
                            <v-dialog
                                persistent
                                activator="parent"
                                max-width="40%"
                            >
                                <template #default="{ isActive }">
                                    <v-card>
                                        <template #prepend>
                                            <v-icon color="red">
                                                mdi-alert</v-icon
                                            >
                                        </template>
                                        <template #title>
                                            确认删除案卷
                                            <span>
                                                {{ item.caseNumber }}
                                            </span>
                                            ?
                                        </template>
                                        <v-card-actions>
                                            <v-btn
                                                :loading="deleteLoading"
                                                min-width="15%"
                                                variant="outlined"
                                                @click="caseDeleteFunc(item)"
                                                style="
                                                    background: linear-gradient(
                                                        to right,
                                                        #4298ee,
                                                        #8bd5ec
                                                    );
                                                    color: white;
                                                "
                                                >删除
                                            </v-btn>
                                            <v-btn
                                                :loading="deleteLoading"
                                                min-width="15%"
                                                variant="outlined"
                                                @click="isActive.value = false"
                                                >取消
                                            </v-btn>
                                        </v-card-actions>
                                    </v-card>
                                </template>
                            </v-dialog>
                        </v-btn>
                        <v-btn variant="text">
                            续传
                            <v-dialog
                                persistent
                                activator="parent"
                                max-width="40%"
                            >
                                <template #default="{ isActive }">
                                    <v-card :loading="isUpload">
                                        <template #append>
                                            <v-icon
                                                @click="isActive.value = false"
                                                >mdi-close</v-icon
                                            >
                                        </template>

                                        <div
                                            style="
                                                position: relative;
                                                min-height: 600px;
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
                                                cursor: isUpload
                                                    ? 'not-allowed'
                                                    : 'default',
                                                pointerEvents: isUpload
                                                    ? 'none'
                                                    : 'auto',
                                            }"
                                        >
                                            <p
                                                style="
                                                    color: #999999;
                                                    margin-top: 0.5rem;
                                                "
                                            >
                                                只能上传doc/docx文件或PDF文件,
                                                可上多个文件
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
                                                    v-for="(
                                                        file, index
                                                    ) in fileList"
                                                    :key="file.name"
                                                    closable
                                                    @click:close="
                                                        removeFile(index)
                                                    "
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
                                                    @dragover.prevent="
                                                        onDragOver
                                                    "
                                                    @dragleave="onDragLeave"
                                                    @drop.prevent="onDrop"
                                                >
                                                    <v-icon
                                                        size="60"
                                                        color="secondary"
                                                        >mdi-cloud-upload</v-icon
                                                    >
                                                    <p style="color: #999999">
                                                        点击图标或拖拽文件到这里上传
                                                    </p>
                                                    <!-- <p style="color: #000000">
                        上传的文件中找不到起诉意见书/提请批准逮捕书
                      </p> -->
                                                    <p>
                                                        请在此补充上传文书或包含该文书的案卷
                                                    </p>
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
                                                    @update:model-value="
                                                        handleFileChange
                                                    "
                                                ></v-file-input>
                                            </div>
                                        </div>

                                        <v-card-actions
                                            class="d-flex justify-center"
                                        >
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
                                                @click="uploadFilesFunc(item)"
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
                                </template>
                            </v-dialog>
                        </v-btn>
                    </template>
                </v-data-table>
                <v-divider></v-divider>
                <v-pagination
                    @update:model-value="queryForCasesFunc"
                    v-model="queryData.page"
                    :length="totalPages"
                    :total-visible="10"
                >
                </v-pagination>
            </client-only>
        </v-card>
    </div>
</template>

<script setup lang="ts">
import { format, getTime } from "date-fns";
import { useEncryption } from "~/utils/encryption";
// import urls from 'public/config.json'

const { encode, decode } = useEncryption();
const {
    getDashboardList,
    getProgress,
    editCaseInfo,
    deleteCase,
    uploadContinue,
} = useApis();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const { updateStatus, setProgersssUpdateStatus } = useUpdateStatus();
const queryLoading = ref<boolean>(false);
const menuShow = ref<boolean>(false);
const dateRange = ref<[Date, Date, ...Date[]] | []>([]);
const formattedDate = ref<string>("");

const itemPerPage = ref([10, 15, 20, 25, 30, 40]);
const totalItems = ref<number>(1);
const totalPages = ref<number>(10);

const pollingItems = ref<
    {
        status_code: number; // 返回状态码，200 表示查询成功，202表示数据未全部准备好, 500代表内部出错了
        progress_numerator: number; // 进度当前值
        progress_denominator: number; // 总进度值
        jump_is_ok: boolean; // 是否可以跳转
        currentsteps: string; // 当前步骤名称
        error_message?: string; // 状态码 500 时显示此错误信息，点击详情页时也展示, 200/202时不显示
    }[]
>([]);

// 查询条件
const queryData = ref<{
    page: number;
    size: number;
    order_by?: string;
    desc?: string;
    suspect: string;
    reason: string;
    date_begin?: number | null;
    date_end?: number | null;
}>({
    page: 1,
    size: 10,
    date_begin: null,
    date_end: null,
    suspect: "",
    reason: "",
});

// table的头部
type TableHeader = {
    title: string;
    key: string;
    align?: "start" | "center" | "end"; // 确保 align 只能是这三个值
    sortable?: boolean;
    width?: string;
};

const tableHeaders: TableHeader[] = [
    {
        title: "案卷编号",
        key: "caseNumber",
        align: "center",
        width: "20%",
    },
    {
        title: "案卷名称",
        key: "caseReason",
        align: "center",
    },
    {
        title: "嫌疑人",
        key: "caseSuspect",
        align: "center",
    },
    {
        title: "录入时间",
        key: "createdAt",
        align: "center",
    },
    {
        title: "操作",
        key: "actions",
        align: "center",
        sortable: false,
    },
];
type TableDataItem = {
    id: number;
    caseNumber: string | null;
    caseReason: string | null;
    caseSuspect: string | null;
    caseUser: number;
    createdAt: string;
    deleted: boolean;

    currentSteps: string | null;
    progress?: number;
    subProgress?: number;
    successed?: boolean;
    jump_is_ok: boolean;
};
const tableDatas = ref<TableDataItem[]>([
    // {
    //   id: 1,
    //   case_number: "案号No.1",
    //   case_reason: "案由Reason",
    //   case_suspect: "嫌疑人Suspect",
    //   case_user: 1,
    //   created_at: "2024-10-27T15:40:02.152",
    //   deleted: false,
    //   currentSteps: "", // 当前步骤名称
    //   progress: 0, // 主进度
    //   subProgress: 0, // 副进度
    //   successed: true, // 调整进度条的颜色，true为blue: false为red
    //   jump_is_ok: false,
    // },
]);

// 格式化日期
const formattedStartDate = () =>
    dateRange.value[0]
        ? format(new Date(dateRange.value[0]), "yyyy-MM-dd")
        : "";
const formattedEndDate = () =>
    dateRange.value[dateRange.value.length - 1]
        ? format(
              new Date(dateRange.value[dateRange.value.length - 1]),
              "yyyy-MM-dd",
          )
        : "";
const handleDateSelect = () => {
    if (dateRange.value.length > 1) {
        setTimeout(() => {
            menuShow.value = false;
        }, 500);
        formattedDate.value = `${formattedStartDate()} 至 ${formattedEndDate()}`;
    }
};

// 日期区间的清除函数
const clearDate = () => {
    dateRange.value = [];
    queryData.value.date_begin = null;
    queryData.value.date_end = null;
};

const showClearBtn = ref<boolean>(false);
const checkQuery = () => {
    queryForCasesFunc();
};

// 获取tableData数据
const queryForCasesFunc = async (newPage?: number) => {
    if (dateRange.value.length > 1) {
        // queryData.value.date_begin = Math.floor(
        //   getTime(formattedStartDate()) / 1000
        // );
        queryData.value.date_begin = Math.floor(getTime(formattedStartDate()));
        // queryData.value.date_end = Math.floor(getTime(formattedEndDate()) / 1000);
        queryData.value.date_end = Math.floor(getTime(formattedEndDate()));
    }
    try {
        queryLoading.value = true;
        if (newPage) {
            queryData.value.page = newPage;
        }
        const response = await getDashboardList(queryData.value);
        if (response.data.records) {
            tableDatas.value = response.data.records.map(
                (item: TableDataItem) => {
                    const itemDate = new Date(item.createdAt);
                    item.createdAt = format(itemDate, "yyyy-MM-dd HH:mm");
                    return {
                        ...item,
                        currentSteps: "", // 当前步骤名称
                        progress: 0, // 主进度
                        subProgress: 0, // 副进度
                        successed: true, // 调整进度条的颜色，true为blue: false为red
                        jump_is_ok: false,
                    };
                },
            );
            // console.log("tableDatas", tableDatas.value);
            totalPages.value = response.data.pages;
            totalItems.value = response.data.total;
            pollingItems.value = [];
            await pollingFinished();
        }
    } catch (e) {
        console.error("mainDashboard.vue: ", e);
        // showSnackbar({
        //     message: "获取案卷列表失败",
        //     type: "error",
        // });
        $toast.error("获取案卷列表失败");
    }
    queryLoading.value = false;
};

const clearQuery = () => {
    queryData.value.suspect = "";
    queryData.value.reason = "";
    formattedDate.value = "";
    clearDate();
    if (queryData.value?.date_begin) {
        queryData.value.date_begin = 0;
        formattedDate.value = "";
    }
    if (queryData.value.date_end) {
        queryData.value.date_end = 0;
    }
    queryForCasesFunc(1);
};

watch(
    () => {
        return !(
            queryData.value.date_begin === null &&
            queryData.value.date_end === null &&
            queryData.value.suspect === "" &&
            queryData.value.reason === ""
        );
    },
    (newVal) => {
        showClearBtn.value = newVal;
    },
);
watch(
    () => updateStatus.value.progressUpdate,
    (newVal) => {
        if (newVal) {
            queryForCasesFunc();
            setProgersssUpdateStatus(false);
        }
    },
);
// 轮询实际内容
const polling = async () => {
    const allFinished = pollingItems.value.every((item) => {
        return (
            item.status_code === 200 ||
            item.status_code === 500 ||
            item.status_code === 666
        );
    });
    if (allFinished) {
        return;
    }

    const promise = tableDatas.value.map(async (item, index) => {
        const pollingItem = pollingItems.value[index];
        if (
            pollingItem.status_code === 202 ||
            pollingItem.status_code === 505 ||
            pollingItem.status_code === 0
        ) {
            const response = await getProgress(item.id);
            if (response.data) {
                const result = response.data;
                const progress_denominator = result.progress_denominator;
                const progress_numerator = result.progress_numerator;

                // 更新pollingItem
                pollingItem.status_code = result.status_code;
                pollingItem.currentsteps = result.currentsteps;
                pollingItem.jump_is_ok = result.jump_is_ok;
                pollingItem.progress_denominator = result.progress_denominator;
                pollingItem.progress_numerator = result.progress_numerator;

                // 更新tableData
                item.currentSteps = result.currentsteps;
                item.jump_is_ok = result.jump_is_ok;
                item.progress =
                    (progress_numerator / progress_denominator) * 100;
                const subProgressGet =
                    progress_denominator === progress_numerator
                        ? progress_denominator
                        : progress_numerator + 1;
                item.subProgress =
                    (subProgressGet / progress_denominator) * 100;
                if (result.status_code === 500 || result.status_code === 666) {
                    item.successed = false;
                    item.progress = item.subProgress;
                    item.currentSteps = result.error_message;
                }
                // console.log("item", item);
            }
            // console.log(response.data);
        }
    });

    await Promise.all(promise);
    // console.log("Promise caseList", pollingItems.value);
    setTimeout(polling, 60000);
};
// 轮询进度状态管理
const pollingFinished = async () => {
    // 初始化状态数组
    pollingItems.value = tableDatas.value.map(() => {
        return {
            status_code: 0,
            progress_numerator: 0,
            progress_denominator: 0,
            currentsteps: "",
            jump_is_ok: false,
            error_message: "",
        };
    });
    try {
        await polling();
    } catch (e) {
        console.error("mainDashboard.vue: getProgress", e);
    }
};

const { addRecentList, deleteRecentList } = useRecentLists();
// 案卷详情按钮
const caseDetailLoading = ref<boolean>(false);
const router = useRouter();
const runtime = useRuntimeConfig();
const caseDetailFunc = async (item: TableDataItem) => {
    caseDetailLoading.value = true;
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
            } else if (result.status_code === 505) {
                // showSnackbar({
                //     message: result.error_message,
                //     type: "info",
                // });
                $toast.info(result.error_message);
            } else if (result.status_code === 666) {
                // showSnackbar({
                //     message: result.error_message,
                //     type: "warning",
                // });
                $toast.warning(result.error_message);
            }
            if (result.jump_is_ok) {
                let isUpload = 0;
                if (result.status_code === 666) {
                    isUpload = 1;
                }
                const encodeId = encode(item.id.toString());
                const encodeIsUpload = encode(isUpload.toString());
                // const url = `${window.location.origin}${runtime.public.appBaseURL}fileModules?id=${encodeId}&isUpload=${encodeIsUpload}`;
                const url = `${window.location.origin}${runtime.public.appBaseURL}fileModules?id=${encodeId}&isUpload=${encodeIsUpload}&caseName=${item.caseReason}&caseSuspect=${item.caseSuspect}`;
                // const url = `${window.location.origin}/fileModules?id=${encodeId}&isUpload=${encodeIsUpload}&caseName=${item.caseReason}&caseSuspect=${item.caseSuspect}`;
                // const url = `${window.location.origin}fileModules?id=${encodeId}&isUpload=${encodeIsUpload}`;
                console.log("mainDashboard", url);
                window.open(url, "_blank");
                // await router.push({
                //   path: "/fileModules",
                //   query: {
                //     id: encodeId,
                //     isUpload: encodeIsUpload,
                //   },
                // });
            }
        }
    } catch (e) {
        // showSnackbar({
        //     message: `获取案卷${item.caseNumber}详情失败`,
        //     type: "error",
        // });
        $toast.error(`获取案卷${item.caseNumber}详情失败`);
        console.log("mainDashboard.vue: getProgerss", e);
    }
    // 添加近期处理
    const recentItem = {
        id: item.id,
        case_number: item.caseNumber,
        case_suspect: item.caseSuspect,
        case_reason: item.caseReason,
    };
    addRecentList(recentItem);
    caseDetailLoading.value = false;
};

const deleteLoading = ref<boolean>(false);
// 案卷删除按钮
const caseDeleteFunc = async (item: TableDataItem) => {
    try {
        deleteLoading.value = true;
        await deleteCase(item.id);
        // showSnackbar({
        //     message: `案卷${item.caseNumber}删除成功`,
        //     type: "success",
        // });
        $toast.success(`案卷${item.caseNumber}删除成功`);
        const recentItem = {
            id: item.id,
            case_number: item.caseNumber,
            case_suspect: item.caseSuspect,
            case_reason: item.caseReason,
        };
        deleteRecentList(recentItem);
        await queryForCasesFunc();
    } catch (e) {
        console.error("mainDashboard.vue: deleteCase", e);
        // showSnackbar({
        //     message: `案卷 ${item.caseNumber} 删除失败`,
        //     type: "error",
        // });
        $toast.error(`案卷 ${item.caseNumber} 删除失败`);
    }
    deleteLoading.value = false;
};

const editLoading = ref<boolean>(false);
const copyInfo = ref<{
    caseId: number;
    caseNumber: string | null;
    caseReason: string | null;
    caseSuspect: string | null;
}>({
    caseId: 0,
    caseNumber: null,
    caseReason: null,
    caseSuspect: null,
});
// 保留item的副本
const editCaseEnter = (item: TableDataItem) => {
    copyInfo.value.caseId = item.id;
    copyInfo.value.caseNumber = item.caseNumber;
    copyInfo.value.caseReason = item.caseReason;
    copyInfo.value.caseSuspect = item.caseSuspect;
};

// 案卷编辑按钮
const caseEditFunc = async (item: TableDataItem) => {
    if (
        copyInfo.value.caseNumber === item.caseNumber &&
        copyInfo.value.caseReason === item.caseReason &&
        copyInfo.value.caseSuspect === item.caseSuspect
    ) {
        return;
    }
    const editData = {
        case_number: copyInfo.value.caseNumber,
        case_reason: copyInfo.value.caseReason,
        case_suspect: copyInfo.value.caseSuspect,
    };
    try {
        editLoading.value = true;
        await editCaseInfo(copyInfo.value.caseId, editData);
        // showSnackbar({
        //     message: `案卷${copyInfo.value.caseNumber}修改成功`,
        //     type: "success",
        // });
        $toast.success(`案卷${copyInfo.value.caseNumber}修改成功`);

        await queryForCasesFunc();
    } catch (e) {
        console.error("mainDashboard.vue: editCaseInfo", e);
        // showSnackbar({
        //     message: "案卷修改出错，请重试",
        //     type: "error",
        // });
        $toast.error("案卷修改出错，请重试");
    }
    editLoading.value = false;
};

// 续传

const isUpload = ref<boolean>(false);
const showUpload = ref<boolean>(false);
const showUploadDialog = () => {
    showUpload.value = !showUpload.value;
};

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
const controller = ref<AbortController | null>(null);
// const caseId = route.query.id as string;
// const decodeCaseId = decode(caseId);
// console.log('decodeCaseId', decodeCaseId)
const uploadFilesFunc = async (item: TableDataItem) => {
    if (fileList.value.length) {
        const formData = new FormData();
        fileList.value.forEach((file) => {
            formData.append("files", file);
        });
        // const decodeCaseId = decode(caseId);
        formData.append("case_id", item.id.toString());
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
onMounted(() => {
    queryForCasesFunc();
});
</script>
<style lang="scss" scoped>
.mainDashboard-container {
    height: 94%;

    .query-input-container {
        @include flex-center-around;
        width: 98.5%;
        height: 9%;
        margin: auto;
        padding: 1.5%;

        .input-container {
            width: 25%;
        }

        .btn-style-active {
            background: linear-gradient(to right, #4298ee, #8bd5ec);
            color: white;
        }
    }

    .table-container {
        width: 98.5%;
        margin: 1% auto;

        .table-style {
            height: 85%;
            font-size: 1rem;
        }
    }
}
</style>
