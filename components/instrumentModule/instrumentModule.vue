<template>
  <div class="instrumentModule-container">
    <v-card
      class="card-container"
      width="100%"
      height="100%"
      v-if="formatedData && formatedData[0].body"
    >
      <template #title>
        <v-icon>mdi-file-document-outline</v-icon>
        <span class="module-title"> 文书 </span>
      </template>
      <div class="file-container">
        <div class="file-in">
          <div class="tab-container">
            <v-tabs
              bg-color="white"
              color="rgb(73,158,238)"
              slider-color="rgb(73,158,238)"
              v-model="tab"
              style="overflow: visible"
            >
              <v-tab value="caseReport">案件审查报告</v-tab>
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
                    v-for="(item, index) in formatedData"
                    :key="index"
                    :value="index"
                  >
                    <v-list-item-title @click="downloadFile(index)">{{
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
                >保存</v-btn
              >
              <v-btn
                variant="text"
                v-if="!isChanging"
                @click="handleShowChange"
                style="height: 100%; position: absolute; right: 128px"
                >修改</v-btn
              >
              <v-btn
                variant="text"
                v-else
                @click="cancleChange"
                style="height: 100%; position: absolute; right: 128px"
                >取消</v-btn
              >
            </v-tabs>
          </div>
          <div class="card-text-container">
            <v-tabs-window v-model="tab" class="text-window">
              <v-tabs-window-item
                value="caseReport"
                class="case-report-container"
              >
                <v-expansion-panels>
                  <v-expansion-panel title="文书基本信息">
                    <v-expansion-panel-text>
                      <div
                        style="
                          background-color: white;
                          border-radius: 8px;
                          padding: 16px;
                        "
                      >
                        <v-row dense>
                          <v-col cols="1" md="6">
                            <v-text-field
                              style="margin-bottom: 16px"
                              label="案件名称"
                              :readonly="!isChanging"
                              variant="outlined"
                              density="compact"
                              :hide-details="true"
                              v-model="formatedData[0].case_name"
                            ></v-text-field>
                          </v-col>
                          <v-col>
                            <v-img
                              @click="handleShowChange"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                        <v-row dense>
                          <v-col cols="1" md="6">
                            <v-text-field
                              style="margin-bottom: 16px"
                              label="案件编号"
                              :readonly="!isChanging"
                              variant="outlined"
                              density="compact"
                              :hide-details="true"
                              v-model="formatedData[0].case_number"
                            ></v-text-field>
                          </v-col>
                          <v-col>
                            <v-img
                              @click="handleShowChange"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                        <v-row dense>
                          <v-col cols="1" md="6">
                            <v-text-field
                              style="margin-bottom: 16px"
                              label="报告日期"
                              :readonly="!isChanging"
                              variant="outlined"
                              density="compact"
                              :hide-details="true"
                              v-model="formatedData[0].report_date"
                            ></v-text-field>
                          </v-col>
                          <v-col>
                            <v-img
                              @click="handleShowChange"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                      </div>
                    </v-expansion-panel-text>
                  </v-expansion-panel>
                </v-expansion-panels>
                <v-virtual-scroll
                  :items="formatedData[0]?.body"
                  height="67.5vh"
                >
                  <template #default="{ item }">
                    <v-row
                      style="
                        background-color: white;
                        border-radius: 8px;
                        margin: 0;
                        padding: 16px;
                        margin-top: 20px;
                      "
                    >
                      <v-col>
                        <span class="item-subtitle">{{ item.subtitle }}</span>
                        <v-textarea
                          :loading="item.isLoading"
                          :disabled="item.isLoading"
                          :hide-details="true"
                          class="input-style"
                          bg-color="rgb(242, 245, 253)"
                          auto-grow
                          :readonly="!isChanging"
                          variant="outlined"
                          density="compact"
                          v-model="item.newContent"
                        ></v-textarea>
                        <v-row dense justify="end" style="height: 32px">
                          <v-col cols="1">
                            <v-img
                              @click="handleShowChange(item)"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                        <div v-show="item.showInput" style="margin-top: 16px">
                          <v-row align="end">
                            <v-col cols="11">
                              <v-textarea
                                :disabled="item.isLoading"
                                label="修改意见"
                                placeholder="输入修改意见后，可以重新生成证据"
                                v-model="item.edit_opinion"
                                rows="4"
                                :loading="item.isLoading"
                                :hide-details="true"
                                class="input-style"
                                bg-color="rgb(243, 285, 255)"
                                auto-grow
                                variant="outlined"
                                density="compact"
                              ></v-textarea>
                            </v-col>
                            <v-col cols="3">
                              <v-row>
                                <v-col>
                                  <v-btn
                                    @click="handleCancelRewrite(item)"
                                    color="secondary"
                                  >
                                    还原
                                  </v-btn>
                                </v-col>
                                <v-col>
                                  <v-btn @click="handleRewrite(item)">
                                    重写
                                  </v-btn>
                                </v-col>
                              </v-row>
                            </v-col>
                          </v-row>
                        </div>
                      </v-col>
                    </v-row>
                  </template>
                </v-virtual-scroll>
              </v-tabs-window-item>
              <v-tabs-window-item value="prosecution" style="margin-top: 16px">
                <v-virtual-scroll :items="formatedData[1]?.body">
                  <template #default="{ item }">
                    <v-row
                      style="
                        background-color: white;
                        border-radius: 8px;
                        padding: 16px;
                        margin: 0;
                        margin-bottom: 16px;
                      "
                    >
                      <v-col>
                        <span class="item-subtitle">{{ item.subtitle }}</span>
                        <v-textarea
                          :loading="item.isLoading"
                          :disabled="item.isLoading"
                          :hide-details="true"
                          class="input-style"
                          bg-color="rgb(242, 245, 253)"
                          auto-grow
                          :readonly="!isChanging"
                          variant="outlined"
                          density="compact"
                          v-model="item.newContent"
                        ></v-textarea>
                        <v-row dense justify="end" style="height: 32px">
                          <v-col cols="1">
                            <v-img
                              @click="handleShowChange(item)"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                        <div v-show="item.showInput" style="margin-top: 16px">
                          <v-row align="end">
                            <v-col cols="11">
                              <v-textarea
                                :disabled="item.isLoading"
                                label="修改意见"
                                placeholder="输入修改意见后，可以重新生成证据"
                                v-model="item.edit_opinion"
                                rows="4"
                                :loading="item.isLoading"
                                :hide-details="true"
                                class="input-style"
                                bg-color="rgb(243, 285, 255)"
                                auto-grow
                                variant="outlined"
                                density="compact"
                              ></v-textarea>
                            </v-col>
                            <v-col cols="3">
                              <v-row>
                                <v-col>
                                  <v-btn
                                    @click="handleCancelRewrite(item)"
                                    color="secondary"
                                  >
                                    还原
                                  </v-btn>
                                </v-col>
                                <v-col>
                                  <v-btn @click="handleRewrite(item)">
                                    重写</v-btn
                                  >
                                </v-col>
                              </v-row>
                            </v-col>
                          </v-row>
                        </div>
                      </v-col>
                    </v-row>
                  </template>
                </v-virtual-scroll>
                <!-- <v-row
                  v-for="item in formatedData[2]?.body"
                  :key="item.subtitle"
                >
                  <v-col>
                    <span class="item-subtitle">{{ item.subtitle }}</span>
                    <v-textarea
                      bg-color="rgb(242, 245, 253)"
                      class="input-style"
                      auto-grow
                      :readonly="!isChanging"
                      variant="outlined"
                      density="compact"
                      :hide-details="true"
                      v-model="item.newContent"
                    >
                    </v-textarea>
                  </v-col>
                </v-row> -->
              </v-tabs-window-item>
              <v-tabs-window-item value="sentencing" style="margin-top: 16px">
                <v-virtual-scroll :items="formatedData[2]?.body">
                  <template #default="{ item }">
                    <v-row
                      style="
                        background-color: white;
                        border-radius: 8px;
                        margin: 0;
                        padding: 16px;
                        margin-bottom: 16px;
                      "
                    >
                      <v-col>
                        <span class="item-subtitle">{{ item.subtitle }}</span>
                        <v-textarea
                          :loading="item.isLoading"
                          :disabled="item.isLoading"
                          :hide-details="true"
                          class="input-style"
                          bg-color="rgb(242, 245, 253)"
                          auto-grow
                          :readonly="!isChanging"
                          variant="outlined"
                          density="compact"
                          v-model="item.newContent"
                        ></v-textarea>
                        <v-row dense justify="end" style="height: 32px">
                          <v-col cols="1">
                            <v-img
                              @click="handleShowChange(item)"
                              class="btn-icon"
                              src="assets/images/icons/edit.svg"
                              alt="edit-icon"
                            />
                          </v-col>
                        </v-row>
                        <div v-show="item.showInput" style="margin-top: 16px">
                          <v-row align="end">
                            <v-col cols="11">
                              <v-textarea
                                :disabled="item.isLoading"
                                label="修改意见"
                                placeholder="输入修改意见后，可以重新生成证据"
                                v-model="item.edit_opinion"
                                rows="4"
                                :loading="item.isLoading"
                                :hide-details="true"
                                class="input-style"
                                bg-color="rgb(243, 285, 255)"
                                auto-grow
                                variant="outlined"
                                density="compact"
                              ></v-textarea>
                            </v-col>
                            <v-col cols="3">
                              <v-row>
                                <v-col>
                                  <v-btn
                                    @click="handleCancelRewrite(item)"
                                    color="secondary"
                                  >
                                    还原
                                  </v-btn>
                                </v-col>
                                <v-col>
                                  <v-btn @click="handleRewrite(item)"
                                    >重写</v-btn
                                  >
                                </v-col>
                              </v-row>
                            </v-col>
                          </v-row>
                        </div>
                      </v-col>
                    </v-row>
                  </template>
                </v-virtual-scroll>
                <!-- <v-row
                  v-for="item in formatedData[2]?.body"
                  :key="item.subtitle"
                >
                  <v-col>
                    <span class="item-subtitle">{{ item.subtitle }}</span>
                    <v-textarea
                      bg-color="rgb(242, 245, 253)"
                      class="input-style"
                      auto-grow
                      :readonly="!isChanging"
                      variant="outlined"
                      density="compact"
                      :hide-details="true"
                      v-model="item.newContent"
                    ></v-textarea>
                  </v-col>
                </v-row> -->
              </v-tabs-window-item>
            </v-tabs-window>
          </div>
        </div>
      </div>
    </v-card>
    <v-card v-else class="card-container" width="100%" height="100%">
      <template #title>
        <v-icon>mdi-file-document-outline</v-icon>
        <span class="module-title"> 文书 </span>
      </template>
      <v-empty-state title="暂无数据"></v-empty-state
    ></v-card>
  </div>
</template>

<script lang="ts" setup>
import { useEncryption } from "~/utils/encryption";
import type {
  DataGet,
  FormatedData,
  FormatedFileBody,
} from "./instrumentModuleInterface";
const { $toast } = useNuxtApp();
const route = useRoute();

const { decode, encode } = useEncryption();
const isChanging = ref<Boolean>(false);
const tab = ref<"caseReport" | "prosecution" | "sentencing">();

const { getOcrDataByStep, editOcrResult, getFileName, getFile, aiRewrite } =
  useApis();
const dataGet = ref<DataGet>();
const formatedData = ref<FormatedData[]>();
const oldData = ref<DataGet>();
const fileName = ref<Record<string, any>>({});

// 获取文书信息
const getInstrument = async (id: number, step: string) => {
  try {
    const response = await getOcrDataByStep(id, step);
    if (response.data) {
      const responseData: DataGet = response.data;
      if (responseData.status_code !== 200) {
        $toast.error("文书获取失败");
        return;
      }
      dataGet.value = responseData;
      const dataToFormat = dataGet.value.data;
      const resultFormat = new Array(dataToFormat.length);
      for (let i = 0; i < dataToFormat.length; i++) {
        const item = dataToFormat[i];
        const body = item.body;
        const newBody = new Array(body.length);
        for (let j = 0; j < body.length; j++) {
          const bodyItem = body[j];
          newBody[j] = {
            subtitle: bodyItem.subtitle,
            content: bodyItem.content,
            newContent: bodyItem.content,
            edit_opinion: "",
            showInput: false,
            isLoading: false,
          };
        }
        resultFormat[i] = {
          ...item,
          body: newBody,
        };
      }
      formatedData.value = resultFormat;
      // 保存最初的副本
      oldData.value = JSON.parse(JSON.stringify(responseData));
      // formatedData.value = responseData.data;
      console.log("formatedData", formatedData.value);
    }
  } catch (error) {
    console.error("instrumentMoudle.vue: 5.1", error);
    $toast.error("请求文书出错");
  }
};

// 取消修改
const cancleChange = () => {
  isChanging.value = false;

  // 将每个input里的showInput改为false,不出现input输入框
  if (formatedData.value) {
    for (const item of formatedData.value) {
      if (item.body) {
        for (const bodyItem of item.body) {
          bodyItem.showInput = false;
        }
      }
    }
    dataGet.value = JSON.parse(JSON.stringify(oldData.value));
    $toast.info("已取消修改", {
      autoClose: 2000,
    });
  }
};

// 展示修改
const handleShowChange = (item?: FormatedFileBody) => {
  if (!isChanging.value) {
    $toast.info("进入文书修改", {
      autoClose: 2000,
    });
  }
  isChanging.value = true;
  if (item) {
    item.showInput = !item.showInput;
  }
};

const handleRewrite = async (item: FormatedFileBody) => {
  try {
    if (item.edit_opinion) {
      item.isLoading = true;
      const response = await aiRewrite(
        queryId,
        item.content,
        item.edit_opinion,
      );
      if (response.data) {
        item.newContent = response.data["修改后内容"];
      }
      // console.log(response.data);
    }
  } catch (e) {
    console.error("instrumentModule.vue: aiRewrite", e);
  }
  item.isLoading = false;
};
const handleCancelRewrite = (item: FormatedFileBody) => {
  item.newContent = item.content;
  item.edit_opinion = "";
};

const queryId = decode(route.query.id as string);
const submit = async () => {
  try {
    $toast.warning("修改可能需要一定的时间，请耐心等待");
    if (dataGet.value) {
      if (formatedData.value) {
        for (const item of formatedData.value) {
          if (item.body) {
            for (const itemBody of item.body) {
              itemBody.showInput = false;
            }
          }
        }
        const sourceData = formatedData.value || [];
        const result = new Array(sourceData.length);

        for (let i = 0; i < sourceData.length; i++) {
          const item = sourceData[i];
          const bodyItems = item.body;
          const newBody = new Array(bodyItems.length);

          for (let j = 0; j < bodyItems.length; j++) {
            const bodyItem = bodyItems[j];
            newBody[j] = {
              subtitle: bodyItem.subtitle,
              content: bodyItem.newContent,
            };
          }

          result[i] = {
            ...item,
            body: newBody,
          };
        }

        const dataToSave = result;
        if (dataToSave) {
          dataGet.value.data = dataToSave;
          const response = await editOcrResult(queryId, "5.1", dataGet.value);
          if (response.data) {
            const responseData = response.data;
            if (responseData.status_code !== 200) {
              $toast.error("修改失败，请重新提交");
              return;
            }
            $toast.success("修改成功!");
            oldData.value = JSON.parse(JSON.stringify(dataGet.value));
            isChanging.value = false;
          }
        }
      }
    }
  } catch (error) {
    $toast.error("文书修改失败");
  }
};

/**
 * 获取文件名
 */
const fetchFileName = async (): Promise<boolean> => {
  try {
    const response = await getFileName(queryId, "final");
    if (response.data?.data) {
      fileName.value = response.data.data;
      return true;
    }
    return false;
  } catch (error) {
    console.error("instrumentModule.vue: fetchFileName", error);
    return false;
  }
};

/**
 * 安全地从路径中获取文件名（不含扩展名）
 */
const getBaseName = (filePath?: string): string | null => {
  if (!filePath) return null;
  return filePath.split(".")[0] || null;
};

/**
 * 安全下载文件
 */
const downloadFile = async (index: number): Promise<void> => {
  // 确保有文件名数据
  if (!fileName.value && !(await fetchFileName())) {
    $toast.error("下载失败，请重试");
    return;
  }

  // 安全检查
  if (!dataGet.value?.data?.[index]?.file_name) {
    $toast.error("无效的文件索引");
    return;
  }

  const baseName = getBaseName(dataGet.value.data[index].file_name);
  if (!baseName || !fileName.value?.[baseName]?.[0]) {
    $toast.error("文件信息不完整");
    return;
  }

  try {
    // 获取文件内容
    const response = await getFile(
      queryId,
      "final",
      baseName,
      fileName.value[baseName][0],
      "blob",
    );

    // 验证响应
    if (response.status !== 200 || !response.data) {
      $toast.error("下载失败，请重试");
      return;
    }

    // 创建下载链接
    const url = URL.createObjectURL(response.data);
    try {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = dataGet.value.data[index].file_name;
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      $toast.success("文件开始下载");
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error("instrumentModule.vue: downloadFile", error);
    $toast.error("文书下载失败");
  }
};
onMounted(() => {
  fetchFileName();
  getInstrument(Number(queryId), "5.1");
});
</script>
<style scoped lang="scss">
.instrumentModule-container {
  @include module-container;

  .card-container {
    display: flex;
    flex-direction: column;
    // flex-grow: 1;
    .module-title {
      @include module-title;
    }
    .file-container {
      width: 95%;
      height: 92%;
      margin: auto;
      // overflow: auto;
      background-color: rgb(242, 245, 253);
      border-radius: 8px;
      .file-in {
        margin: 16px auto;
        height: 88%;
        .tab-container {
          width: 95%;
          margin: auto;
        }
        .card-text-container {
          flex-grow: 1;
          height: 100%;
          width: 95%;
          margin: 2px auto;
          overflow-y: auto;
          // background-color: white;

          /* .text-window { */
          // margin: 2%;
          /* } */
          .case-report-container {
            padding-top: 16px;
          }
        }
      }
    }
  }
  .item-subtitle {
    font-weight: bold;
    font-size: 1.1rem;
    margin: 30px 4px;
  }
  .input-style {
    white-space: pre-line; /* 处理 \n 为换行 */
    font-size: 1rem;
  }
  .btn-icon {
    width: 48px;
  }
}
</style>
