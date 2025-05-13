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
                            <v-tab value="case-report">案件审查报告</v-tab>
                            <v-tab value="prosecution">起诉书</v-tab>
                            <v-tab value="sentencing">量刑意见书</v-tab>

                            <v-menu>
                                <template v-slot:activator="{ props }">
                                    <v-btn
                                        variant="text"
                                        v-bind="props"
                                        style="
                                            height: 100%;
                                            position: absolute;
                                            right: 0px;
                                        "
                                        >下载</v-btn
                                    >
                                </template>
                                <v-list>
                                    <v-list-item
                                        v-for="(item, index) in formatedData"
                                        :key="index"
                                        :value="index"
                                    >
                                        <v-list-item-title
                                            @click="download(index)"
                                            >{{
                                                item.file_name
                                            }}</v-list-item-title
                                        >
                                    </v-list-item>
                                </v-list>
                            </v-menu>
                            <v-btn
                                variant="text"
                                :disabled="!isChanging as boolean"
                                style="
                                    height: 100%;
                                    position: absolute;
                                    right: 64px;
                                "
                                @click="submit"
                                >保存</v-btn
                            >
                            <v-btn
                                variant="text"
                                v-if="!isChanging"
                                @click="handleShowChange"
                                style="
                                    height: 100%;
                                    position: absolute;
                                    right: 128px;
                                "
                                >修改</v-btn
                            >
                            <v-btn
                                variant="text"
                                v-else
                                @click="cancle"
                                style="
                                    height: 100%;
                                    position: absolute;
                                    right: 128px;
                                "
                                >取消</v-btn
                            >
                        </v-tabs>
                    </div>
                    <v-divider></v-divider>
                    <div class="card-text-container">
                        <v-tabs-window v-model="tab" class="text-window">
                            <v-tabs-window-item
                                value="case-report"
                                class="case-report-container"
                            >
                                <div
                                    style="
                                        background-color: white;
                                        border-radius: 0.5rem;
                                        padding: 1rem;
                                    "
                                >
                                    <v-row dense>
                                        <v-col cols="1" md="6">
                                            <v-text-field
                                                style="margin-bottom: 1rem"
                                                label="案件名称"
                                                :readonly="!isChanging"
                                                variant="outlined"
                                                density="compact"
                                                :hide-details="true"
                                                v-model="
                                                    formatedData[0].case_name
                                                "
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
                                                style="margin-bottom: 1rem"
                                                label="案件编号"
                                                :readonly="!isChanging"
                                                variant="outlined"
                                                density="compact"
                                                :hide-details="true"
                                                v-model="
                                                    formatedData[0].case_number
                                                "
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
                                                style="margin-bottom: 1rem"
                                                label="报告日期"
                                                :readonly="!isChanging"
                                                variant="outlined"
                                                density="compact"
                                                :hide-details="true"
                                                v-model="
                                                    formatedData[0].report_date
                                                "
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
                                <v-row
                                    style="
                                        background-color: white;
                                        border-radius: 0.5rem;
                                        padding: 1rem;
                                        margin-top: 2rem;
                                    "
                                    v-for="item in formatedData[0]?.body"
                                    :key="item.subtitle"
                                >
                                    <v-col>
                                        <span class="item-subtitle">{{
                                            item.subtitle
                                        }}</span>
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
                                        <v-row
                                            dense
                                            justify="end"
                                            style="height: 2rem"
                                        >
                                            <v-col cols="1">
                                                <v-img
                                                    @click="
                                                        handleShowChange(item)
                                                    "
                                                    class="btn-icon"
                                                    src="assets/images/icons/edit.svg"
                                                    alt="edit-icon"
                                                />
                                            </v-col>
                                        </v-row>
                                        <div
                                            v-show="item.showInput"
                                            style="margin-top: 1rem"
                                        >
                                            <v-row align="end">
                                                <v-col cols="11">
                                                    <v-textarea
                                                        :disabled="
                                                            item.isLoading
                                                        "
                                                        label="修改意见"
                                                        placeholder="输入修改意见后，可以重新生成证据"
                                                        v-model="
                                                            item.edit_opinion
                                                        "
                                                        rows="4"
                                                        :loading="
                                                            item.isLoading
                                                        "
                                                        :hide-details="true"
                                                        class="input-style"
                                                        bg-color="rgb(243, 285, 255)"
                                                        auto-grow
                                                        variant="outlined"
                                                        density="compact"
                                                    ></v-textarea>
                                                </v-col>
                                                <v-col cols="1">
                                                    <v-row>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleCancelRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-cancel"
                                                            >
                                                            </v-btn>
                                                        </v-col>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-sync"
                                                            ></v-btn>
                                                        </v-col>
                                                    </v-row>
                                                </v-col>
                                            </v-row>
                                        </div>
                                    </v-col>
                                </v-row>
                            </v-tabs-window-item>
                            <v-tabs-window-item
                                value="prosecution"
                                style="margin-top: 2%"
                            >
                                <v-row
                                    style="
                                        background-color: white;
                                        border-radius: 0.5rem;
                                        padding: 1rem;
                                        margin-bottom: 1rem;
                                    "
                                    v-for="item in formatedData[1]?.body"
                                    :key="item.subtitle"
                                >
                                    <v-col>
                                        <span class="item-subtitle">{{
                                            item.subtitle
                                        }}</span>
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
                                        <v-row
                                            dense
                                            justify="end"
                                            style="height: 2rem"
                                        >
                                            <v-col cols="1">
                                                <v-img
                                                    @click="
                                                        handleShowChange(item)
                                                    "
                                                    class="btn-icon"
                                                    src="assets/images/icons/edit.svg"
                                                    alt="edit-icon"
                                                />
                                            </v-col>
                                        </v-row>
                                        <div
                                            v-show="item.showInput"
                                            style="margin-top: 1rem"
                                        >
                                            <v-row align="end">
                                                <v-col cols="11">
                                                    <v-textarea
                                                        :disabled="
                                                            item.isLoading
                                                        "
                                                        label="修改意见"
                                                        placeholder="输入修改意见后，可以重新生成证据"
                                                        v-model="
                                                            item.edit_opinion
                                                        "
                                                        rows="4"
                                                        :loading="
                                                            item.isLoading
                                                        "
                                                        :hide-details="true"
                                                        class="input-style"
                                                        bg-color="rgb(243, 285, 255)"
                                                        auto-grow
                                                        variant="outlined"
                                                        density="compact"
                                                    ></v-textarea>
                                                </v-col>
                                                <v-col cols="1">
                                                    <v-row>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleCancelRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-cancel"
                                                            >
                                                            </v-btn>
                                                        </v-col>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-sync"
                                                            ></v-btn>
                                                        </v-col>
                                                    </v-row>
                                                </v-col>
                                            </v-row>
                                        </div>
                                    </v-col>
                                </v-row>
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
                            <v-tabs-window-item
                                value="sentencing"
                                style="margin-top: 2%"
                            >
                                <v-row
                                    style="
                                        background-color: white;
                                        border-radius: 0.5rem;
                                        padding: 1rem;
                                        margin-bottom: 1rem;
                                    "
                                    v-for="item in formatedData[2]?.body"
                                    :key="item.subtitle"
                                >
                                    <v-col>
                                        <span class="item-subtitle">{{
                                            item.subtitle
                                        }}</span>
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
                                        <v-row
                                            dense
                                            justify="end"
                                            style="height: 2rem"
                                        >
                                            <v-col cols="1">
                                                <v-img
                                                    @click="
                                                        handleShowChange(item)
                                                    "
                                                    class="btn-icon"
                                                    src="assets/images/icons/edit.svg"
                                                    alt="edit-icon"
                                                />
                                            </v-col>
                                        </v-row>
                                        <div
                                            v-show="item.showInput"
                                            style="margin-top: 1rem"
                                        >
                                            <v-row align="end">
                                                <v-col cols="11">
                                                    <v-textarea
                                                        :disabled="
                                                            item.isLoading
                                                        "
                                                        label="修改意见"
                                                        placeholder="输入修改意见后，可以重新生成证据"
                                                        v-model="
                                                            item.edit_opinion
                                                        "
                                                        rows="4"
                                                        :loading="
                                                            item.isLoading
                                                        "
                                                        :hide-details="true"
                                                        class="input-style"
                                                        bg-color="rgb(243, 285, 255)"
                                                        auto-grow
                                                        variant="outlined"
                                                        density="compact"
                                                    ></v-textarea>
                                                </v-col>
                                                <v-col cols="1">
                                                    <v-row>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleCancelRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-cancel"
                                                            >
                                                            </v-btn>
                                                        </v-col>
                                                        <v-col>
                                                            <v-btn
                                                                @click="
                                                                    handleRewrite(
                                                                        item,
                                                                    )
                                                                "
                                                                variant="text"
                                                                size="defalut"
                                                                density="comfortable"
                                                                icon="mdi-sync"
                                                            ></v-btn>
                                                        </v-col>
                                                    </v-row>
                                                </v-col>
                                            </v-row>
                                        </div>
                                    </v-col>
                                </v-row>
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
    dataGet,
    fileBody,
    formatedData,
    formatedFileBody,
} from "./instrumentModuleInterface";
import { it } from "date-fns/locale";
import { compileScript } from "vue/compiler-sfc";
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const route = useRoute();

const { decode, encode } = useEncryption();
const isChanging = ref<Boolean>(false);
const tab = ref();

const { getOcrDataByStep, editOcrResult, getFileName, getFile, aiRewrite } =
    useApis();
const dataGet = ref<dataGet>();
const formatedData = ref<formatedData[]>();
const oldData = ref<dataGet>();
const fileName = ref<Record<string, any>>({});

const getInstrument = async (id: number, step: string) => {
    try {
        const _response = await getOcrDataByStep(id, step);
        if (_response.data) {
            const _result = _response.data;
            if (_result.status_code !== 200) {
                // showSnackbar({
                //     type: "error",
                //     message: "文书获取失败",
                // });
                $toast.error("文书获取失败");
                return;
            }
            dataGet.value = _result;
            formatedData.value = dataGet.value?.data.map((item) => ({
                ...item,
                body: item.body.map((bodyItem) => ({
                    ...bodyItem,
                    newContent: bodyItem.content,
                    edit_opinion: "",
                    showInput: false,
                    isLoading: false,
                })),
            }));
            oldData.value = JSON.parse(JSON.stringify(_result));
            console.log("formatedData", formatedData.value);
        }
    } catch (error) {
        console.error("instrumentMoudle.vue: 5.1", error);
        // showSnackbar({
        //     type: "error",
        //     message: "获取文书出错",
        // });
        $toast.error("获取文书出错");
    }
};

const cancle = () => {
    isChanging.value = false;
    dataGet.value = JSON.parse(JSON.stringify(oldData.value));
    // showSnackbar({
    //     type: "info",
    //     message: "已取消修改",
    // });
    $toast.info("已取消修改");
};

const handleShowChange = (item?: formatedFileBody) => {
    if (!isChanging.value) {
        // showSnackbar({
        //     message: "进入文书修改",
        //     type: "info",
        // });
        $toast.info("进入文书修改");
    }
    isChanging.value = true;
    if (item) {
        item.showInput = !item.showInput;
    }
};

const handleRewrite = async (item: formatedFileBody) => {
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
            console.log(response.data);
        }
    } catch (e) {
        console.error("instrumentModule.vue: aiRewrite", e);
    }
    item.isLoading = false;
};
const handleCancelRewrite = (item: formatedFileBody) => {
    item.newContent = item.content;
    item.edit_opinion = "";
};

const queryId = decode(route.query.id as string);
const submit = async () => {
    try {
        // showSnackbar({
        //     type: "warning",
        //     message: "修改可能需要一定的时间，请耐心等待",
        // });
        $toast.warning("修改可能需要一定的时间，请耐心等待");
        if (dataGet.value) {
            formatedData.value?.forEach((item: formatedData) => {
                item.body.forEach((bodyItem: formatedFileBody) => {
                    bodyItem.showInput = false;
                });
            });
            let dataToSave = formatedData.value?.map((item: formatedData) => ({
                ...item,
                body: item.body.map((bodyItem: formatedFileBody) => ({
                    subtitle: bodyItem.subtitle,
                    content: bodyItem.newContent,
                })),
            }));
            console.log("dataToSave", dataToSave);
            if (dataToSave) {
                dataGet.value.data = dataToSave;
                const _response = await editOcrResult(
                    queryId,
                    "5.1",
                    dataGet.value,
                );
                if (_response.data) {
                    const _result = _response.data;
                    if (_result.status_code !== 200) {
                        // showSnackbar({
                        //     type: "error",
                        //     message: "修改失败，请重新提交",
                        // });
                        $toast.error("修改失败，请重新提交");
                        return;
                    }
                    // showSnackbar({
                    //     type: "success",
                    //     message: "修改成功!",
                    // });
                    $toast.success("修改成功");
                    oldData.value = JSON.parse(JSON.stringify(dataGet.value));
                    isChanging.value = false;
                }
            }
        }
    } catch (error) {
        // showSnackbar({
        //     type: "error",
        //     message: "文书修改失败",
        // });
        $toast.error("文书修改失败");
    }
};

const getName = async () => {
    try {
        const _response = await getFileName(queryId, "final");
        if (_response.data) {
            const _result = _response.data;
            fileName.value = _result.data;
        }
        console.log("fileName", fileName.value);
    } catch (error) {
        console.error("instrumentModule.vue: getName", error);
    }
};
const download = async (index: number) => {
    if (!fileName.value) {
        await getName();
        if (!fileName) {
            // showSnackbar({
            //     type: "error",
            //     message: "下载失败，请重试",
            // });
            $toast.error("下载失败，请重试");
            return;
        }
    }
    try {
        const _name = dataGet.value?.data[index].file_name.split(".")[0];
        // console.log("_name", _name);
        if (_name) {
            // console.log("fila ", fileName.value[_name][0]);
            const _response = await getFile(
                queryId,
                "final",
                _name,
                fileName.value[_name][0],
                "blob",
            );
            console.log("_response", _response);
            if (_response.data) {
                const _result = _response.data;
                if (_response.status !== 200) {
                    // showSnackbar({
                    //     type: "error",
                    //     message: "下载失败，请重试",
                    // });
                    $toast.error("下载失败，请重试");

                    return;
                }

                // console.log(_result);
                const _url = URL.createObjectURL(_result);
                const _a = document.createElement("a");
                _a.href = _url;
                if (dataGet.value?.data[index].file_name) {
                    _a.download = dataGet.value?.data[index].file_name;
                }
                // console.log("_a", _a);
                // console.log("_name", _name);
                if (_a.download) {
                    _a.click();
                }

                URL.revokeObjectURL(_url);

                // showSnackbar({
                //     type: "success",
                //     message: "文件开始下载",
                // });
                $toast.success("文件开始下载");
            }
        }
    } catch (error) {
        console.error("instrumentModule.vue: download", error);
        // showSnackbar({
        //     type: "error",
        //     message: "文书下载失败",
        // });
        $toast.error("文书下载失败");
    }
};
onMounted(() => {
    getName();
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
            border-radius: 0.5rem;
            .file-in {
                margin: 2% auto;
                height: 88%;
                .tab-container {
                    width: 95%;
                    margin: auto;
                }
                .card-text-container {
                    flex-grow: 1;
                    height: 100%;
                    width: 95%;
                    margin: 2% auto;
                    overflow-y: auto;
                    // background-color: white;

                    /* .text-window { */
                    // margin: 2%;
                    /* } */
                    .case-report-container {
                        padding-top: 1rem;
                    }
                }
            }
        }
    }
    .item-subtitle {
        font-weight: bold;
        font-size: 1.1rem;
        margin: 2rem 0.25rem;
    }
    .input-style {
        white-space: pre-line; /* 处理 \n 为换行 */
        font-size: 1rem;
    }
    .btn-icon {
        width: 3rem;
    }
}
</style>
