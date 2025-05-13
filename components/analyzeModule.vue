<template>
    <div class="analyzeModule-container">
        <v-card width="100%" height="100%" class="card-container">
            <template #title>
                <v-icon>mdi-book-open-outline</v-icon>
                <span class="module-title"> 分析结果 </span></template
            >
            <v-divider></v-divider>
            <div class="file-container">
                <div class="file-in">
                    <div class="tabs-container">
                        <v-tabs
                            bg-color="white"
                            color="rgb(73,158,238)"
                            slider-color="rgb(73,158,238)"
                            v-model="tabs"
                            style="flex-shrink: 0"
                        >
                            <v-tab
                                v-for="(nameOut, key) in datas"
                                :key="key"
                                :value="key"
                                >{{ key }}
                            </v-tab>
                            <v-tab value="量刑分析">量刑分析</v-tab>
                            <v-tab value="检察监督">检察监督</v-tab>
                        </v-tabs>
                    </div>
                    <v-divider></v-divider>
                    <v-card-text class="card-text-container">
                        <v-tabs-window class="tabs-windows" v-model="tabs">
                            <v-tabs-window-item
                                class="tabs-window"
                                v-for="(nameOut, key) in datas"
                                :key="key"
                                :value="key"
                            >
                                <v-tabs
                                    color="secondary"
                                    direction="vertical"
                                    v-model="cards"
                                >
                                    <v-tab
                                        v-for="(listItem, index) in nameOut"
                                        :key="index"
                                        :value="listItem"
                                        >{{ listItem.section_title_name }}
                                    </v-tab>
                                </v-tabs>
                                <v-divider class="ms-0" vertical></v-divider>
                                <v-tabs-window
                                    v-model="cards"
                                    direction="vertical"
                                    class="list-window"
                                >
                                    <v-tabs-window-item
                                        class="list-window-item"
                                        v-for="(listItem, index) in nameOut"
                                        :key="index"
                                        :value="listItem"
                                    >
                                        <div class="listItem-out">
                                            <div class="listItem-in">
                                                <div
                                                    style="
                                                        height: 93%;
                                                        overflow: auto;
                                                    "
                                                >
                                                    <v-card
                                                        color="rgb(242, 245, 253)"
                                                        v-for="(
                                                            cardItem, cardIndex
                                                        ) in listItem.content"
                                                        class="content"
                                                        @click="
                                                            setDocTitle(
                                                                cardItem,
                                                            )
                                                        "
                                                    >
                                                        <template #title>
                                                            {{
                                                                `${cardIndex + 1}.${cardItem.title}`
                                                            }}
                                                        </template>
                                                        <template #text>
                                                            {{
                                                                cardItem.abstract
                                                            }}
                                                        </template>
                                                    </v-card>
                                                </div>
                                            </div>
                                        </div>
                                    </v-tabs-window-item>
                                </v-tabs-window>
                            </v-tabs-window-item>
                            <v-tabs-window-item
                                value="量刑分析"
                                class="tab-sentencing"
                            >
                                <div class="select-out">
                                    <div class="select-in">
                                        <v-select
                                            hide-details
                                            color="secondary"
                                            v-model="selectedLaw"
                                            class="setencing-select"
                                            label="法律规定"
                                            variant="outlined"
                                            :items="dataSentencing?.法律规定"
                                            item-title="full_content"
                                            :menu-props="{
                                                maxWidth: '50%',
                                            }"
                                        >
                                            <template #item="{ item }">
                                                <v-card
                                                    width="95%"
                                                    style="
                                                        margin: 0.5rem auto;
                                                        background-color: rgb(
                                                            242,
                                                            245,
                                                            253
                                                        );
                                                    "
                                                    @click="
                                                        selectLaw(item.title)
                                                    "
                                                >
                                                    <template #text>{{
                                                        item.title
                                                    }}</template>
                                                    <template #actions>
                                                        <v-btn
                                                            prepend-icon="mdi-content-copy"
                                                            color="#999"
                                                            @click="
                                                                copyText(
                                                                    item.title,
                                                                )
                                                            "
                                                            >复制</v-btn
                                                        >
                                                    </template>
                                                </v-card>
                                            </template>
                                        </v-select>
                                    </div>
                                </div>
                                <div class="select-out">
                                    <div class="select-in">
                                        <v-select
                                            hide-details
                                            v-model="selectedSuspectName"
                                            label="嫌疑人"
                                            variant="outlined"
                                            :items="dataSentencing?.量刑分析"
                                            item-title="嫌疑人姓名"
                                            :menu-props="{
                                                maxWidth: '50%',
                                                contentClass: 'wrap-items',
                                            }"
                                        >
                                            <template #item="{ item }">
                                                <v-card
                                                    width="95%"
                                                    style="
                                                        margin: 0.5rem auto;
                                                        background-color: rgb(
                                                            242,
                                                            245,
                                                            253
                                                        );
                                                    "
                                                    @click="
                                                        selectSuspect(
                                                            item.title,
                                                        )
                                                    "
                                                >
                                                    <template #title>{{
                                                        item.title
                                                    }}</template>
                                                    <template #actions>
                                                        <v-btn
                                                            prepend-icon="mdi-content-copy"
                                                            color="#999"
                                                            @click="
                                                                copyText(
                                                                    item.title,
                                                                )
                                                            "
                                                            >复制</v-btn
                                                        >
                                                    </template>
                                                </v-card>
                                            </template>
                                        </v-select>
                                    </div>
                                </div>
                                <div class="suspectTab-container">
                                    <v-tabs
                                        v-model="suspectTab"
                                        direction="vertical"
                                        class="suspect-tab"
                                    >
                                        <v-tab
                                            v-for="tab in selectedSuspect?.量刑步骤"
                                            :key="tab.步骤名称"
                                            :value="tab.步骤名称"
                                            >{{ tab.步骤名称 }}
                                        </v-tab>
                                    </v-tabs>
                                    <v-divider vertical></v-divider>
                                    <v-tabs-window
                                        v-model="suspectTab"
                                        class="suspect-tab-window"
                                    >
                                        <v-tabs-window-item
                                            class="suspect-tab-window-item"
                                            v-for="item in selectedSuspect?.量刑步骤"
                                            :key="item.步骤名称"
                                            :value="item.步骤名称"
                                        >
                                            <v-tabs
                                                v-model="subSuspectTab"
                                                class="suspect-subtabs"
                                            >
                                                <v-tab
                                                    class="suspect-subtab"
                                                    v-for="subTab in item.步骤内容"
                                                    >{{ subTab.卡片名称 }}
                                                </v-tab>
                                            </v-tabs>
                                            <v-divider></v-divider>
                                            <v-tabs-window
                                                class="suspect-subtab-window"
                                                v-model="subSuspectTab"
                                            >
                                                <div class="color-out">
                                                    <div class="color-in">
                                                        <v-tabs-window-item
                                                            class="suspect-subtab-window-item"
                                                            v-for="subCard in item.步骤内容"
                                                            :value="
                                                                subCard.卡片名称
                                                            "
                                                        >
                                                            <div
                                                                class="suspect-subtab-container"
                                                            >
                                                                <v-card
                                                                    color="rgb(242, 245, 253)"
                                                                    width="95%"
                                                                    class="sub-tab-card"
                                                                    v-if="
                                                                        Array.isArray(
                                                                            subCard.卡片内容,
                                                                        )
                                                                    "
                                                                    v-for="cardContent in subCard.卡片内容"
                                                                >
                                                                    <v-card-text>
                                                                        {{
                                                                            cardContent.full_content
                                                                        }}
                                                                    </v-card-text>
                                                                    <template
                                                                        #actions
                                                                    >
                                                                        <v-btn
                                                                            prepend-icon="mdi-content-copy"
                                                                            color="#999"
                                                                            @click="
                                                                                copyText(
                                                                                    cardContent.full_content,
                                                                                )
                                                                            "
                                                                            >复制</v-btn
                                                                        >
                                                                    </template>
                                                                </v-card>
                                                                <v-card
                                                                    color="rgb(242, 245, 253)"
                                                                    v-else
                                                                    width="95%"
                                                                    class="sub-tab-card"
                                                                >
                                                                    <v-card-text>
                                                                        {{
                                                                            subCard.卡片内容
                                                                        }}
                                                                    </v-card-text>
                                                                    <template
                                                                        #actions
                                                                    >
                                                                        <v-btn
                                                                            prepend-icon="mdi-content-copy"
                                                                            color="#999"
                                                                            @click="
                                                                                copyText(
                                                                                    subCard.卡片内容,
                                                                                )
                                                                            "
                                                                            >复制</v-btn
                                                                        >
                                                                    </template>
                                                                </v-card>
                                                            </div>
                                                        </v-tabs-window-item>
                                                    </div>
                                                </div>
                                            </v-tabs-window>
                                        </v-tabs-window-item>
                                    </v-tabs-window>
                                </div>
                            </v-tabs-window-item>
                            <v-tabs-window-item
                                class="override-tab-item"
                                value="检察监督"
                            >
                                <v-expansion-panels
                                    class="override-panels"
                                    variant="popout"
                                >
                                    <!-- <v-expansion-panel class="override-panel" title="监督规则">
                  </v-expansion-panel> -->
                                    <v-expansion-panel
                                        class="override-panel"
                                        title="监督结果"
                                    >
                                        <v-expansion-panel-text>
                                            <v-card
                                                v-for="(
                                                    item, index
                                                ) in oversightResults"
                                                :key="index"
                                                :title="item.rule"
                                                color="rgb(242,245,253)"
                                                style="margin: 1rem auto"
                                            >
                                                <v-card-text>
                                                    <v-row dense>
                                                        <v-col cols="6">
                                                            涉及材料位置:
                                                            <v-chip
                                                                color="secondary"
                                                            >
                                                                {{ item.pages }}
                                                            </v-chip>
                                                        </v-col>
                                                        <v-col cols="6">
                                                            是否通过监督:
                                                            <v-chip
                                                                color="secondary"
                                                            >
                                                                {{
                                                                    item.result
                                                                        ? "是"
                                                                        : "否"
                                                                }}
                                                            </v-chip>
                                                        </v-col>
                                                    </v-row>
                                                </v-card-text>
                                                <v-card-text>
                                                    <v-row dense>
                                                        <v-col cols="12"
                                                            >详细分析说明:
                                                        </v-col>
                                                        <v-col>
                                                            <v-textarea
                                                                readonly
                                                                variant="outlined"
                                                                auto-grow
                                                                color="secondary"
                                                                v-model="
                                                                    item.analysis_result
                                                                "
                                                            >
                                                            </v-textarea>
                                                        </v-col>
                                                    </v-row>
                                                </v-card-text>
                                            </v-card>
                                        </v-expansion-panel-text>
                                    </v-expansion-panel>
                                </v-expansion-panels>
                            </v-tabs-window-item>
                        </v-tabs-window>
                    </v-card-text>
                </div>
            </div>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
import type {
    DataSentencing,
    AnalyzeSentencingItem,
    LawType,
} from "~/types/ananlyzeModule";

// import { useSnackbar } from "#imports";
import { useEncryption } from "~/utils/encryption";
import type { OversightResultItem } from "./analyzeModuleInterface";
const { encode, decode } = useEncryption();
const route = useRoute();
const queryId = decode(route.query.id as string);
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const cards = ref();
const tabs = ref();
const datas = ref();
const suspectTab = ref<string>("");
const subSuspectTab = ref<string>();
const dataSentencing = ref<DataSentencing | null>();
// {
// 法律规定: [
//   {
//     legal_name: "中华人民共和国刑法",
//     code_article:
//       "【自首】犯罪以后自动投案，如实供述自己的罪行的，是自首。对于自首的犯罪分子，可以从轻或者减轻处罚。其中，犯罪较轻的，可以免除处罚。被采取强制措施的犯罪嫌疑人、被告人和正在服刑的罪犯，如实供述司法机关还未掌握的本人其他罪行的，以自首论。犯罪嫌疑人虽不具有前两款规定的自首情节，但是如实供述自己罪行的，可以从轻处罚；因其如实供述自己罪行，避免特别严重后果发生的，可以减轻处罚。",
//     code_id: 67,
//     full_content:
//       "中华人民共和国刑法 第六十七条 【自首】犯罪以后自动投案，如实供述自己的罪行的，是自首。对于自首的犯罪分子，可以从轻或者减轻处罚。其中，犯罪较轻的，可以免除处罚。被采取强制措施的犯罪嫌疑人、被告人和正在服刑的罪犯，如实供述司法机关还未掌握的本人其他罪行的，以自首论。犯罪嫌疑人虽不具有前两款规定的自首情节，但是如实供述自己罪行的，可以从轻处罚；因其如实供述自己罪行，避免特别严重后果发生的，可以减轻处罚。",
//   },
// ],
// 量刑分析: [
//   {
//     嫌疑人姓名: "张三", // 该字段为嫌疑人的姓名
//     量刑步骤: [
//       // 量刑的具体步骤列表
//       {
//         步骤名称: "步骤一", // 左侧竖列名称
//         步骤内容: [
//           // 以下每一个内容都是上分对应的一个横栏卡片
//           {
//             卡片名称: "法律规定", // 卡片名称
//             卡片内容: [
//               {
//                 full_content:
//                   "中华人民共和国刑法 第一百三十条 公民对国家事务的知情权、参与权和监督权是有保障的。",
//               },
//             ], // 卡片的详细内容1
//           },
//           {
//             卡片名称: "适用分析", // 适用分析卡片
//             卡片内容:
//               "根据案件情况，该条法律适用于嫌疑人的行为。根据案件情况，该条法律适用于嫌疑人的行为。根据案件情况，该条法律适用于嫌疑人的行为。", // 卡片的详细内容2
//           },
//           {
//             卡片名称: "结果", // 结果卡片
//             卡片内容: "不适用此条法律条款。", // 结果的内容
//           },
//         ],
//       },
//     ],
//   },
// ],
// }

const { getOcrDataByStep, aiCheckResult } = useApis();
const { setEvidenceLists } = useEvidenceLists();
const getAnalyzeResult = async () => {
    try {
        const _response = await getOcrDataByStep(Number(queryId), "3.1");
        if (_response.data.data) {
            datas.value = _response.data.data;
        }
    } catch (error) {
        console.error("analyzeModule.vue: 3.1", error);
    }
};
const getSentencingAnalyze = async () => {
    try {
        const responseSentencing = await getOcrDataByStep(
            Number(queryId),
            "6.1",
        );
        if (responseSentencing.data.data) {
            if (
                responseSentencing.data.status_code === 201 ||
                responseSentencing.data.status_code === 202
            ) {
                return;
            }
            dataSentencing.value = responseSentencing.data.data;
            if (dataSentencing.value?.量刑分析[0].嫌疑人姓名) {
                selectedSuspectName.value =
                    dataSentencing.value?.量刑分析[0].嫌疑人姓名;
            }
            selectedSuspect.value = dataSentencing.value?.量刑分析[0];
            if (selectedSuspect.value?.量刑步骤[0].步骤名称) {
                suspectTab.value = selectedSuspect.value?.量刑步骤[0].步骤名称;
            }
            // console.log("ts", dataSentencing.value);
        }
    } catch (e) {
        console.error("analyzeModule.vue: 6.1", e);
    }
};

const setDocTitle = (cardItem: {
    title: string;
    abstract: string;
    positions: {
        evidence_name: string;
        sentence: string;
        start_page: number;
    }[];
}) => {
    const _doc_titles = [];
    for (let item of cardItem.positions) {
        _doc_titles.push({
            start_page: item.start_page,
        });
    }
    setEvidenceLists(_doc_titles);
};

const selectedLaw = ref<string>();
const selectLaw = (item: string) => {
    selectedLaw.value = item;
    console.log(selectedLaw.value);
};
const selectedSuspectName = ref<string>("");
const selectedSuspect = ref<AnalyzeSentencingItem>();
const selectSuspect = (item: string) => {
    selectedSuspectName.value = item;
    console.log(selectedSuspectName.value);
    const find = dataSentencing.value?.量刑分析.find((item) => {
        return item.嫌疑人姓名 === selectedSuspectName.value;
    });
    if (find) {
        selectedSuspect.value = find;
        console.log("suspect", find);
    }
};

const oversightResults = ref<OversightResultItem[]>([
    {
        rule: "对犯罪嫌疑人以外的人适用传唤",
        result: true,
        analysis_result: "暂无",
        pages: "0-0",
    },
    {
        rule: "证据是否链条完整",
        result: false,
        analysis_result:
            "该条法律适用于嫌疑人的行为。根据案件情况，该条法律适用于嫌疑人的行为。根据案件情况，该条",
        pages: "0-0",
    },
]);

const getAICheckResult = async () => {
    try {
        if (queryId) {
            const response = await aiCheckResult(queryId);
            console.log("aiCheckResult", response.data);
            if (response.data && response.data.status_code === 200) {
                oversightResults.value = response.data.data;
            } else {
                // showSnackbar({
                //     message: response.data.message,
                //     type: "error",
                // });
                $toast.error(`${response.data.message}`);
            }
        }
    } catch (e) {
        console.error("analyzeModule.vue: aiCheckResult", e);
    }
};
// 复制功能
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
            // showSnackbar({
            //     message: "复制成功",
            //     type: "success",
            // });
            $toast.success("复制成功");
        } else {
            throw new Error("Failed to copy text");
        }
    } catch (e) {
        console.error("analyzeModule.vue: copyText", e);
        // showSnackbar({
        //     message: "复制失败，请手动复制",
        //     type: "error",
        // });
        $toast.error("复制失败，请手动复制");
    }
};
onMounted(() => {
    getAnalyzeResult();
    getSentencingAnalyze();
    getAICheckResult();
});
</script>
<style scoped lang="scss">
.analyzeModule-container {
    @include module-container;

    .card-container {
        display: flex;
        flex-direction: column;

        .module-title {
            @include module-title;
        }
        .file-container {
            height: 95%;
            .file-in {
                width: 95%;
                height: 98%;
                border-radius: 0.5rem;
                margin: auto;
                padding: 2% 0;
                background-color: rgb(242, 245, 253);
                .tabs-container {
                    width: 95%;
                    margin: auto;
                }
            }
        }
    }
}

.card-text-container {
    display: flex;
    flex-direction: column;
    padding: 0;
    flex-grow: 1;
    margin: 2% auto;
    width: 95%;
    height: 92%;
    background-color: white;

    .tabs-windows {
        height: 100%;

        .tabs-window {
            display: flex;
            height: 100%;
            flex-grow: 1;

            .content-list {
                width: 30%;
                padding: 0;
                font-size: 1rem;
                overflow-y: auto;
            }

            .list-window {
                height: 100%;
                .list-window-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    overflow: auto;
                    .listItem-out {
                        width: 95%;
                        height: 100%;
                        margin: auto;
                        background-color: rgb(242, 245, 253);
                        .listItem-in {
                            background-color: white;
                            height: 100%;
                            width: 95%;
                            margin: auto;
                            .content {
                                margin: 3%;
                                width: 90%;
                                overflow-y: auto;
                            }
                        }
                    }
                }
            }
        }

        .tab-sentencing {
            height: 100%;
            width: 100%;
            display: flex;
            flex-direction: column;
            justify-content: start;
            gap: 2%;

            .select-out {
                width: 95%;
                margin: 2% auto;
                background-color: rgb(242, 245, 253);
                .select-in {
                    width: 95%;
                    margin: 2% auto;
                    background-color: white;
                }
            }

            .suspectTab-container {
                width: 100%;
                height: 100%;
                overflow: auto;
                display: flex;

                .suspect-tab {
                    //width: 20%;
                    height: 100%;
                }
                .suspect-tab-window {
                    width: 100%;
                    .suspect-tab-window-item {
                        width: 100%;
                        .suspect-subtabs {
                            width: 100%;
                        }
                        .suspect-subtab-window {
                            width: 100%;
                            height: 50%;
                            .color-out {
                                width: 95%;
                                margin: auto;
                                background-color: rgb(242, 245, 253);
                                .color-in {
                                    width: 95%;
                                    margin: 2% auto;
                                    background-color: white;
                                    overflow: auto;
                                    .suspect-subtab-window-item {
                                        width: 100%;
                                        height: 50%;
                                        .suspect-subtab-container {
                                            width: 100%;
                                            height: 450px;
                                            overflow-y: auto;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                .sub-tab-card {
                    margin: 5% auto;
                }
            }
        }
        .override-tab-item {
            overflow: auto;
            .override-panels {
                margin-top: 1rem;
                .override-panel {
                    margin-bottom: 1rem;
                }
            }
        }
    }
}
</style>
