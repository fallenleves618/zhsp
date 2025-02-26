<template>
  <div class="analyzeModule-container">
    <v-card width="100%" height="100%" class="card-container">
      <template #title><span class="module-title"> 分析结果 </span></template>
      <v-divider></v-divider>
      <v-tabs
          bg-color="white"
          color="rgb(73,158,238)"
          slider-color="rgb(73,158,238)"
          v-model="tabs"
          style="flex-shrink: 0"
      >
        <v-tab v-for="(nameOut, key) in datas" :key="key" :value="key">{{
            key
          }}
        </v-tab>
        <v-tab value="量刑分析">量刑分析</v-tab>
      </v-tabs>
      <v-divider></v-divider>
      <v-card-text class="card-text-container">
        <v-tabs-window class="tabs-windows" v-model="tabs">
          <v-tabs-window-item
              class="tabs-window"
              v-for="(nameOut, key) in datas"
              :key="key"
              :value="key"
          >
            <v-tabs color="secondary" direction="vertical" v-model="cards">
              <v-tab
                  v-for="(listItem, index) in nameOut"
                  :key="index"
                  :value="listItem"
              >{{ listItem.section_title_name }}
              </v-tab
              >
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
                <div style="height: 85%; overflow: auto">
                  <v-card
                      v-for="(cardItem, cardIndex) in listItem.content"
                      class="content"
                      @click="setDocTitle(cardItem)"
                  >
                    <template #title>
                      {{ `${cardIndex + 1}.${cardItem.title}` }}
                    </template>
                    <template #text>
                      {{ cardItem.abstract }}
                    </template>
                  </v-card>
                </div>
              </v-tabs-window-item>
            </v-tabs-window>
          </v-tabs-window-item>
          <v-tabs-window-item value="量刑分析" class="tab-sentencing">
            <v-select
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
                <v-card @click="selectLaw(item.title)"
                >
                  <template #text>{{ item.title }}</template>
                </v-card>
              </template>
            </v-select>
            <v-select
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
                <v-card @click="selectSuspect(item.title)"
                >
                  <template #title>{{ item.title }}</template>
                </v-card>
              </template>
            </v-select>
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
                </v-tab
                >
              </v-tabs>
              <v-divider vertical></v-divider>
              <v-tabs-window v-model="suspectTab">
                <v-tabs-window-item
                    v-for="item in selectedSuspect?.量刑步骤"
                    :key="item.步骤名称"
                    :value="item.步骤名称"
                >
                  <v-tabs v-model="subSuspectTab">
                    <v-tab v-for="subTab in item.步骤内容">{{
                        subTab.卡片名称
                      }}
                    </v-tab>
                  </v-tabs>
                  <v-divider></v-divider>
                  <v-tabs-window v-model="subSuspectTab">
                    <v-tabs-window-item
                        v-for="subCard in item.步骤内容"
                        :value="subCard.卡片名称"
                    >
                      <v-card
                          width="95%"
                          class="sub-tab-card"
                          v-if="Array.isArray(subCard.卡片内容)"
                          v-for="cardContent in subCard.卡片内容"
                      >
                        <v-card-text>
                          {{ cardContent.full_content }}
                        </v-card-text>
                      </v-card>
                      <v-card v-else width="95%" class="sub-tab-card">
                        <v-card-text>
                          {{ subCard.卡片内容 }}
                        </v-card-text>
                      </v-card>
                    </v-tabs-window-item>
                  </v-tabs-window>
                </v-tabs-window-item>
              </v-tabs-window>
            </div>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import type {
  DataSentencing,
  AnalyzeSentencingItem,
  LawType,
} from "~/types/ananlyzeModule";

import {useSnackbar} from "#imports";

const route = useRoute();
const {showSnackbar} = useSnackbar();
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

const {getOcrDataByStep} = useApis();
const {setEvidenceLists} = useEvidenceLists();
const getAnalyzeResult = async () => {
  try {
    const _response = await getOcrDataByStep(Number(route.query.id), "3.1");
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
        Number(route.query.id),
        "6.1"
    );
    if (responseSentencing.data.data) {
      if (
          responseSentencing.data.status_code === 201 ||
          responseSentencing.data.status_code === 202
      ) {
        return;
      }
      dataSentencing.value = responseSentencing.data.data;
      console.log("ts", dataSentencing.value);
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
onMounted(() => {
  getAnalyzeResult();
  getSentencingAnalyze();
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
  }
}

.card-text-container {
  display: flex;
  flex-direction: column;
  padding: 0;
  flex-grow: 1;
  height: 100%;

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

          .content {
            margin: 3%;
            width: 90%;
            overflow-y: auto;
          }
        }
      }
    }

    .tab-sentencing {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: start;
      gap: 2%;

      .setencing-select {
        margin-top: 5%;
      }

      .suspectTab-container {
        width: 100%;
        height: 100%;
        overflow: auto;
        display: flex;

        .suspect-tab {
          width: 20%;
        }

        .sub-tab-card {
          margin: 5% auto;
        }
      }
    }
  }
}
</style>
