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
        ></v-text-field>
      </div>
      <v-menu width="auto" v-model="menuShow" :close-on-content-click="false">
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
        :loading="queryLoading"
        :disabled="queryLoading"
        variant="outlined"
        @click="checkQuery"
        >查询</v-btn
      >
      <v-btn variant="outlined">按部门导入</v-btn>
    </v-card>
    <v-card
      :disabled="queryLoading"
      height="86%"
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
          <template #item.case_number="{ item }">
            {{ item.case_number }}
            <!-- 进度条 -->
            <v-progress-linear
              height="12%"
              rounded
              :model-value="item.progress"
              :color="item.successed ? 'blue' : 'red'"
              striped
            >
            </v-progress-linear>
          </template>
          <template #loading>
            <v-skeleton-loader type="table-row@12"></v-skeleton-loader>
          </template>
          <template #item.actions="{ item }">
            <v-btn
              color="secondary"
              variant="text"
              size="small"
              @click="caseDetailFunc(item)"
              >详情</v-btn
            >
            <v-btn color="secondary" variant="text" size="small"
              >编辑
              <v-dialog
                persistent
                activator="parent"
                max-width="30%"
                @after-enter="editCaseEnter(item)"
              >
                <template #default="{ isActive }">
                  <v-card title="编辑" prepend-icon="mdi-pencil">
                    <div class="d-flex flex-column align-sm-center">
                      <v-text-field
                        :loading="editLoading"
                        :disabled="editLoading"
                        v-model="copyInfo.case_number"
                        width="80%"
                        density="compact"
                        variant="outlined"
                        label="案卷编号"
                        prepend-icon="mdi-file-edit"
                      ></v-text-field>
                      <v-text-field
                        :loading="editLoading"
                        :disabled="editLoading"
                        v-model="copyInfo.case_reason"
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
                        v-model="copyInfo.case_suspect"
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
                        min-width="20%"
                        variant="outlined"
                        @click="caseEditFunc(item)"
                        >确认</v-btn
                      >
                      <v-btn
                        min-width="20%"
                        :loading="editLoading"
                        variant="outlined"
                        @click="isActive.value = false"
                        >取消</v-btn
                      >
                    </v-card-actions>
                  </v-card>
                </template>
              </v-dialog>
            </v-btn>
            <v-btn color="red" variant="text" size="small"
              >删除
              <v-dialog persistent activator="parent" max-width="30%">
                <template #default="{ isActive }">
                  <v-card>
                    <template #prepend>
                      <v-icon color="red"> mdi-alert </v-icon>
                    </template>
                    <template #title>
                      确认删除案卷
                      <span style="color: red">
                        {{ item.case_number }}
                      </span>
                      ?
                    </template>
                    <v-card-actions>
                      <v-btn
                        :loading="deleteLoading"
                        min-width="20%"
                        variant="outlined"
                        @click="caseDeleteFunc(item)"
                        >删除</v-btn
                      >
                      <v-btn
                        :loading="deleteLoading"
                        min-width="20%"
                        variant="outlined"
                        @click="isActive.value = false"
                        >取消</v-btn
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

const { getDashboardList, getOcrDataByStep, editCaseInfo, deleteCase } =
  useApis();
const { showSnackbar } = useSnackbar();

const queryLoading = ref<boolean>(false);
const menuShow = ref<boolean>(false);
const dateRange = ref<[Date, Date, ...Date[]] | []>([]);
const formattedDate = ref<string>("");

const itemPerPage = ref([10, 15, 20, 25, 30, 40]);
const totalItems = ref<number>(1);
const totalPages = ref<number>(10);

const pollingItems = ref<
  {
    status_code: number;
    message: string;
    progress: number;
    successed: boolean;
    finished: boolean;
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
  date_begin?: number;
  date_end?: number;
}>({
  page: 1,
  size: 12,
  suspect: "",
  reason: "",
});

// table的头部
type TableHeader = {
  title: string;
  key: string;
  align?: "start" | "center" | "end"; // 确保 align 只能是这三个值
  sortable?: boolean;
};

const tableHeaders: TableHeader[] = [
  {
    title: "案卷编号",
    key: "case_number",
    align: "center",
  },
  {
    title: "案卷名称",
    key: "case_reason",
    align: "center",
  },
  {
    title: "嫌疑人",
    key: "case_suspect",
    align: "center",
  },
  {
    title: "录入时间",
    key: "created_at",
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
  case_number: string | null;
  case_reason: string | null;
  case_suspect: string | null;
  case_user: number;
  created_at: string;
  deleted: boolean;
  progress?: number;
  successed?: boolean;
};
const tableDatas = ref<TableDataItem[]>([
  {
    id: 1,
    case_number: "案号No.1",
    case_reason: "案由Reason",
    case_suspect: "嫌疑人Suspect",
    case_user: 1,
    created_at: "2024-10-27T15:40:02.152",
    deleted: false,
    progress: 0,
    successed: true, // 调整进度条的颜色，true为blue: false为red
  },
]);

// 格式化日期
const formattedStartDate = () =>
  dateRange.value[0] ? format(new Date(dateRange.value[0]), "yyyy-MM-dd") : "";
const formattedEndDate = () =>
  dateRange.value[dateRange.value.length - 1]
    ? format(
        new Date(dateRange.value[dateRange.value.length - 1]),
        "yyyy-MM-dd"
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
};

const checkQuery = () => {
  // if (!suspectData.value && !reasonData.value) {
  //   return;
  // }
  queryForCasesFunc();
};

// 获取tableData数据
const queryForCasesFunc = async (newPage?: number) => {
  if (dateRange.value.length > 1) {
    queryData.value.date_begin = getTime(formattedStartDate());
    queryData.value.date_end = getTime(formattedEndDate());
  }
  try {
    queryLoading.value = true;
    if (newPage) {
      queryData.value.page = newPage;
    }
    const response = await getDashboardList(queryData.value);
    if (response.data.records) {
      tableDatas.value = response.data.records.map((item: TableDataItem) => {
        return {
          ...item,
          progress: 0,
          successed: true,
        };
      });
      console.log("tableDatas", tableDatas.value);
      totalPages.value = response.data.pages;
      totalItems.value = response.data.total;
      pollingItems.value = [];
      await pollingFinished();
    }
  } catch (e) {
    console.error("mainDashboard.vue: ", e);
  }
  queryLoading.value = false;
  queryData.value.suspect = "";
  queryData.value.reason = "";
  if (queryData.value?.date_begin) {
    queryData.value.date_begin = 0;
    formattedDate.value = "";
  }
  if (queryData.value.date_end) {
    queryData.value.date_end = 0;
  }
};

// 轮询实际内容
const polling = async () => {
  const allFinished = pollingItems.value.every((item) => {
    return item.successed;
  });
  if (allFinished) {
    return;
  }

  const promise = tableDatas.value.map(async (item, index) => {
    if (!pollingItems.value[index].finished) {
      const response = await getOcrDataByStep(item.id, "1.1");
      // console.log(response.data);
      if (response.data?.status_code === 500) {
        pollingItems.value[index].finished = true;
        pollingItems.value[index].successed = false;
        item.successed = false;
        item.progress = 100;
      }
      if (response.data?.data?.progress) {
        pollingItems.value[index].progress = response.data.data.progress;
        item.progress = response.data.data.progress;
        if (response.data.data.progress === 100) {
          pollingItems.value[index].successed = true;
          pollingItems.value[index].finished = true;
        }
      }
      if (response.data?.message) {
        pollingItems.value[index].message = response.data.message;
      }
      if (response.data?.status_code) {
        pollingItems.value[index].status_code = response.data.status_code;
      }
    }
  });

  await Promise.all(promise);
  // console.log("Promise", pollingItems.value);
  setTimeout(polling, 5000);
};
// 轮询进度状态管理
const pollingFinished = async () => {
  // 初始化状态数组
  pollingItems.value = tableDatas.value.map(() => {
    return {
      message: "",
      status_code: 0,
      successed: false,
      finished: false,
      progress: 0,
    };
  });
  try {
    await polling();
  } catch (e) {
    console.error("mainDashboard.vue: getOcrResult 1.2", e);
  }
};

const { addRecentList } = useRecentLists();
// 案卷详情按钮
const caseDetailFunc = (item: TableDataItem) => {
  const recentItem = {
    id: item.id,
    case_number: item.case_number,
    case_suspect: item.case_suspect,
    case_reason: item.case_reason,
  };
  addRecentList(recentItem);
};

const deleteLoading = ref<boolean>(false);
// 案卷删除按钮
const caseDeleteFunc = async (item: TableDataItem) => {
  try {
    deleteLoading.value = true;
    await deleteCase(item.id);
    showSnackbar({
      message: `案卷${item.case_number}删除成功`,
      type: "success",
    });
    queryForCasesFunc();
  } catch (e) {
    console.error("mainDashboard.vue: deleteCase", e);
    showSnackbar({
      message: `案卷 ${item.case_number} 删除失败`,
      type: "error",
    });
  }
  deleteLoading.value = false;
};

const editLoading = ref<boolean>(false);
const copyInfo = ref<{
  case_id: number;
  case_number: string | null;
  case_reason: string | null;
  case_suspect: string | null;
}>({
  case_id: 0,
  case_number: null,
  case_reason: null,
  case_suspect: null,
});
// 保留item的副本
const editCaseEnter = (item: TableDataItem) => {
  copyInfo.value.case_id = item.id;
  copyInfo.value.case_number = item.case_number;
  copyInfo.value.case_reason = item.case_reason;
  copyInfo.value.case_suspect = item.case_suspect;
};

// 案卷编辑按钮
const caseEditFunc = async (item: TableDataItem) => {
  if (
    copyInfo.value.case_number === item.case_number &&
    copyInfo.value.case_reason === item.case_reason &&
    copyInfo.value.case_suspect === item.case_suspect
  ) {
    return;
  }
  const editData = {
    case_number: copyInfo.value.case_number,
    case_reson: copyInfo.value.case_reason,
    case_suspect: copyInfo.value.case_suspect,
  };
  try {
    editLoading.value = true;
    await editCaseInfo(copyInfo.value.case_id, editData);
    showSnackbar({
      message: `案卷${copyInfo.value.case_number}修改成功`,
      type: "success",
    });

    queryForCasesFunc();
  } catch (e) {
    console.error("mainDashboard.vue: editCaseInfo", e);
    showSnackbar({
      message: "案卷修改出错，请重试",
      type: "error",
    });
  }
  editLoading.value = false;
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
    width: 98%;
    height: 10%;
    margin: auto;
    padding: 1.5rem;
    .input-container {
      width: 25%;
    }
    .btn-style-active {
      background: linear-gradient(to right, #4298ee, #8bd5ec);
      color: white;
    }
  }
  .table-container {
    width: 98%;
    margin: 1rem auto;
    .table-style {
      height: 83%;
    }
  }
}
</style>
