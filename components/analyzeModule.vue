<template>
  <div class="analyzeModule-container">
    <v-card width="100%" height="100%" class="card-container">
      <template #title> <span class="module-title"> 分析结果 </span></template>
      <v-tabs bg-color="white" color="rgb(73,158,238)" slider-color="rgb(73,158,238)" v-model="tabs">
        <v-tab value="case-report">有争议内容</v-tab>
        <v-tab value="prosecution">无争议内容</v-tab>
      </v-tabs>
      <v-divider></v-divider>
      <v-card-text class="card-text-container">
        <v-tabs-window class="tabs-windows" v-model="tabs">
          <v-tabs-window-item class="tabs-window" value="case-report">
            <v-list class="content-list" :items="[1, 2, 3, 4]"></v-list>
            <v-card class="content">你好，这个是详细的信息</v-card>
          </v-tabs-window-item>
          <v-tabs-window-item class="tabs-window" value="prosecution">
            <v-list class="content-list" :items="[1, 2, 3, 4]"></v-list>
            <v-card class="content">你好，这个是详细的信息</v-card>
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>

  </div>
</template>

<script lang="ts" setup>

const route = useRoute();

const tabs = ref();
const data = ref();

const { getOcrDataByStep } = useApis();
const getAnalyzeResult = async () => {
  try {
    const _response = await getOcrDataByStep(Number(route.query.id),'4.1');
    console.log(_response);
  } catch (error) {

  }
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
      }

      .content {
        height: 100%;
        flex: 1;
      }
    }
  }

}
</style>
