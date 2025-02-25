<template>
  <div class="analyzeModule-container">
    <v-card width="100%" height="100%" class="card-container">
      <template #title> <span class="module-title"> 分析结果 </span></template>
      <v-tabs bg-color="white" color="rgb(73,158,238)" slider-color="rgb(73,158,238)" v-model="tabs"
        style="flex-shrink: 0">
        <v-tab v-for="(nameOut, key) in datas" :key="key" :value="key">{{
          key
        }}</v-tab>
      </v-tabs>
      <v-divider></v-divider>
      <v-card-text class="card-text-container">
        <v-tabs-window class="tabs-windows" v-model="tabs">
          <v-tabs-window-item class="tabs-window" v-for="(nameOut, key) in datas" :key="key" :value="key">
            <v-tabs direction="vertical" v-model="cards">
              <v-tab v-for="(listItem, index) in nameOut" :key="index" :value="listItem">{{ listItem.section_title_name
                }}</v-tab>
              <!-- @click="loadContent(listItem)" -->
            </v-tabs>
            <!-- <v-list class="content-list">
              <v-list-item v-for="(item, index) in value" :key="index" :value="item" color="#4399EE" variant="tonal">
                <v-list-item-title v-text="item.section_title_name" @click="loadContent(item)"></v-list-item-title>
              </v-list-item>
            </v-list> -->
            <v-divider class="ms-0" vertical></v-divider>
            <v-tabs-window v-model="cards" direction="vertical" class="list-window">
              <v-tabs-window-item class="list-window-item" v-for="(listItem, index) in nameOut" :key="index"
                :value="listItem">
                <div style="height: 90%; overflow: auto">
                  <v-card v-for="(cardItem, cardIndex) in listItem.content" class="content"
                    @click="setDocTitle(cardItem)">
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
        </v-tabs-window>
      </v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
const route = useRoute();

const cards = ref();
const tabs = ref();
const datas = ref();

const { getOcrDataByStep } = useApis();
const { setEvidenceLists } = useEvidenceLists();
const getAnalyzeResult = async () => {
  try {
    const _response = await getOcrDataByStep(Number(route.query.id), "3.1");
    datas.value = _response.data.data;
  } catch (error) { }
};

const setDocTitle = (cardItem: {
  title: string,
  abstract: string,
  positions: {
    evidence_name: string,
    sentence: string,
    start_page: number
  }[]
}) => {
  const _doc_titles = [];
  for (let item of cardItem.positions) {
    _doc_titles.push({
      start_page:item.start_page
    })
  }
  setEvidenceLists(_doc_titles);
}
onMounted(() => {
  getAnalyzeResult();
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
  }
}
</style>
