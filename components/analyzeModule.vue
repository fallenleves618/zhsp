<template>
  <div class="analyzeModule-container">
    <v-card width="100%" height="100%" class="card-container">
      <template #title> <span class="module-title"> 分析结果 </span></template>
      <v-tabs bg-color="white" color="rgb(73,158,238)" slider-color="rgb(73,158,238)" v-model="tabs"
        style="flex-shrink: 0;">
        <v-tab v-for="(value, key) in datas" :key="key" :value="key">{{ key }}</v-tab>
      </v-tabs>
      <v-divider></v-divider>
      <v-card-text class="card-text-container">
        <v-tabs-window class="tabs-windows" v-model="tabs">
          <v-tabs-window-item class="tabs-window" v-for="(value, key) in datas" :key="key" :value="key">
            <v-list class="content-list">
              <v-list-item v-for="(item, index) in value" :key="index" :value="item" color="#4399EE" variant="tonal">
                <v-list-item-title v-text="item.section_title_name" @click="loadContent(item)"></v-list-item-title>
              </v-list-item>
            </v-list>
            <v-divider class="ms-0" vertical></v-divider>
            <v-card class="content">
              <v-card-item v-for="(item, index) in datasItem?.content" :key="index">
                <v-card-title>
                  {{ `${index + 1}.${item.title}` }}
                </v-card-title>
                <v-card-text>
                  {{ item.abstract }}
                </v-card-text>
              </v-card-item>
            </v-card>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>

  </div>
</template>

<script lang="ts" setup>

const route = useRoute();

const tabs = ref();
const datas = ref();
const datasItem = ref();

const { getOcrDataByStep } = useApis();
const getAnalyzeResult = async () => {
  try {
    const _response = await getOcrDataByStep(Number(route.query.id), '3.1');
    datas.value = _response.data.data;
  } catch (error) {

  }
}
const loadContent = (item: any) => {
  datasItem.value = item;
}

onMounted(() => {
  getAnalyzeResult();
})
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

      .content {
        flex: 1;
        overflow-y: auto;
      }
    }
  }

}
</style>
