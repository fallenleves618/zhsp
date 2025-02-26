<template>
  <div class="instrumentModule-container">
    <v-card
      class="card-container"
      width="100%"
      height="100%"
      v-if="data && data.data[0].body"
    >
      <template #title>
        <span class="module-title"> 文书 </span>
      </template>
      <v-tabs
        bg-color="white"
        color="rgb(73,158,238)"
        slider-color="rgb(73,158,238)"
        v-model="tab"
        style="overflow: visible"
      >
        <v-tab value="case-report">类案审查报告</v-tab>
        <v-tab value="prosecution">起诉书</v-tab>
        <v-tab value="sentencing">量刑意见书</v-tab>

        <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn
              variant="text"
              v-bind="props"
              style="height: 100%; position: absolute; right: 0px"
              >下载</v-btn
            >
          </template>
          <v-list>
            <v-list-item
              v-for="(item, index) in data.data"
              :key="index"
              :value="index"
            >
              <v-list-item-title @click="download(index)">{{
                item.file_name
              }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
        <v-btn
          variant="text"
          :disabled="!isChanging as boolean"
          style="height: 100%; position: absolute; right: 64px"
          @click="submit"
          >上传</v-btn
        >
        <v-btn
          variant="text"
          v-if="!isChanging"
          @click="isChanging = true"
          style="height: 100%; position: absolute; right: 128px"
          >修改</v-btn
        >
        <v-btn
          variant="text"
          v-else
          @click="cancle"
          style="height: 100%; position: absolute; right: 128px"
          >取消</v-btn
        >
      </v-tabs>
      <v-divider></v-divider>
      <v-card-text class="card-text-container">
        <v-tabs-window v-model="tab" style="padding-top: 10px">
          <v-tabs-window-item value="case-report" class="case-report-container">
            <v-row dense>
              <v-col cols="1" md="6">
                <v-text-field
                  label="类案名称"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="data.data[0].case_name"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row dense>
              <v-col cols="1" md="6">
                <v-text-field
                  label="类案编号"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="data.data[0].case_number"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row dense>
              <v-col cols="1" md="6">
                <v-text-field
                  label="报告日期"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="data.data[0].report_date"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-row v-for="item in data.data[0]?.body" :key="item.subtitle">
              <v-col>
                <v-textarea
                  :label="item.subtitle"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="item.content"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-tabs-window-item>
          <v-tabs-window-item value="prosecution">
            <v-row v-for="item in data.data[1]?.body" :key="item.subtitle">
              <v-col>
                <v-textarea
                  :label="item.subtitle"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="item.content"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-tabs-window-item>
          <v-tabs-window-item value="sentencing">
            <v-row v-for="item in data.data[2]?.body" :key="item.subtitle">
              <v-col>
                <v-textarea
                  :label="item.subtitle"
                  :readonly="!isChanging"
                  variant="outlined"
                  density="compact"
                  :hide-details="true"
                  v-model="item.content"
                ></v-textarea>
              </v-col>
            </v-row>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>
    <v-card v-else class="card-container" width="100%" height="100%">
      <template #title> 文书 </template>
      <v-empty-state title="暂无数据"></v-empty-state
    ></v-card>
  </div>
</template>

<script lang="ts" setup>
const { showSnackbar } = useSnackbar();
const route = useRoute();

const isChanging = ref<Boolean>(false);
const tab = ref();

const { getOcrDataByStep, editOcrResult, getFileName, getFile } = useApis();
const data = ref();
const oldData = ref();
const fileName = ref([]);

const getInstrument = async (id: number, step: string) => {
  try {
    const _response = await getOcrDataByStep(id, step);
    if (_response.data) {
      const _result = _response.data;
      if (_result.status_code !== 200) {
        showSnackbar({
          type: "error",
          message: "文书获取失败",
        });
        return;
      }
      data.value = _result;
      oldData.value = JSON.parse(JSON.stringify(_result));
      // console.log(data.value)
    }
  } catch (error) {
    console.error("instrumentMoudle.vue: 5.1", error);
    showSnackbar({
      type: "error",
      message: "获取文书出错",
    });
  }
};

const cancle = () => {
  isChanging.value = false;
  data.value = JSON.parse(JSON.stringify(oldData.value));
  showSnackbar({
    type: "info",
    message: "已取消修改",
  });
};

const submit = async () => {
  try {
    showSnackbar({
      type: "warning",
      message: "修改可能需要一定的时间，请耐心等待",
    });
    const _response = await editOcrResult(
      String(route.query.id),
      "5.1",
      data.value
    );
    if (_response.data) {
      const _result = _response.data;
      if (_result.status_code !== 200) {
        showSnackbar({
          type: "error",
          message: "修改失败，请重新提交",
        });
        return;
      }
      showSnackbar({
        type: "success",
        message: "修改成功!",
      });
      oldData.value = JSON.parse(JSON.stringify(data.value));
      isChanging.value = false;
    }
  } catch (error) {
    showSnackbar({
      type: "error",
      message: "未知错误，请重试",
    });
  }
};

const getName = async () => {
  try {
    const _response = await getFileName(String(route.query.id), "final");
    if (_response.data) {
      const _result = _response.data;
      fileName.value = _result.data;
    }
  } catch (error) {}
};
const download = async (index: number) => {
  if (fileName.value.length === 0) {
    await getName();
    if (fileName.value.length === 0) {
      showSnackbar({
        type: "error",
        message: "下载失败，请重试",
      });
      return;
    }
  }
  try {
    const _name = data.value.data[index].file_name.split(".")[0];
    const _response = await getFile(
      String(route.query.id),
      "final",
      _name,
      fileName.value[_name][0],
      "blob"
    );
    if (_response.data) {
      const _result = _response.data;
      if (_response.status !== 200) {
        showSnackbar({
          type: "error",
          message: "下载失败，请重试",
        });
        return;
      }

      console.log(_result);
      const _url = URL.createObjectURL(_result);
      const _a = document.createElement("a");
      _a.href = _url;
      _a.download = _name;
      _a.click();

      URL.revokeObjectURL(_url);

      showSnackbar({
        type: "success",
        message: "文件开始下载",
      });
    }
  } catch (error) {
    showSnackbar({
      type: "error",
      message: "未知错误，请重试",
    });
  }
};
onMounted(() => {
  getInstrument(Number(route.query.id), "5.1");
});
</script>
<style scoped lang="scss">
.instrumentModule-container {
  @include module-container;

  .card-container {
    display: flex;
    flex-direction: column;

    .module-title {
      @include module-title;
    }
  }
}

.card-text-container {
  flex-grow: 1;
  overflow-y: auto;

  .case-report-container {
    padding-top: 1rem;
  }
}
</style>
