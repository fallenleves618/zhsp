<template>
  <div class="instrumentModule-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 文书 </span>
      </template>
      <v-tabs bg-color="white" color="rgb(73,158,238)" slider-color="rgb(73,158,238)" v-model="tab">
        <v-tab value="case-report">类案审查报告</v-tab>
        <v-tab value="prosecution">起诉书</v-tab>
        <v-tab value="sentencing">量刑意见书</v-tab>
        <v-btn variant="text" style="height: 100%;position: absolute;right: 0px;">下载</v-btn>
        <v-btn variant="text" :disabled="!isChanging as boolean"
          style="height: 100%;position: absolute;right: 64px;">上传</v-btn>
        <v-btn variant="text" v-if="!isChanging" @click="isChanging = true"
          style="height: 100%;position: absolute;right: 128px;">修改</v-btn>
        <v-btn variant="text" v-else @click="isChanging = false"
          style="height: 100%;position: absolute;right: 128px;">取消</v-btn>
      </v-tabs>
      <v-card-text class="card-text-container">
        <v-tabs-window v-model="tab">
          <v-tabs-window-item value="case-report" class="case-report-container">
            <v-row dense align="center">
              <v-col cols="1" md="2">类案名称</v-col>
              <v-col cols="1" md="6">
                <v-text-field label="类案名称" :readonly="!isChanging" variant="outlined" density="compact"
                  :hide-details="true"></v-text-field>
              </v-col>
            </v-row>
            <v-row dense align="center">
              <v-col cols="1" md="2">类案编号</v-col>
              <v-col cols="1" md="6">
                <v-text-field label="类案编号" :readonly="!isChanging" variant="outlined" density="compact"
                  :hide-details="true"></v-text-field>
              </v-col>
            </v-row>
            <v-row dense align="center">
              <v-col cols="1" md="2">报告日期</v-col>
              <v-col cols="1" md="6">
                <v-text-field label="报告日期" :readonly="!isChanging" variant="outlined" density="compact"
                  :hide-details="true"></v-text-field>
              </v-col>
            </v-row>
            <v-row dense v-for="i in 10" :key="i">
              <v-col>
                <div class="title">这个是标题</div>
                <v-textarea label="报告日期" :readonly="!isChanging" variant="outlined" density="compact"
                  :hide-details="true"></v-textarea>
              </v-col>
            </v-row>
          </v-tabs-window-item>
          <v-tabs-window-item value="prosecution">
            Two
          </v-tabs-window-item>
          <v-tabs-window-item value="sentencing">
            Three
          </v-tabs-window-item>
        </v-tabs-window>
      </v-card-text>
    </v-card>
  </div>
</template>

<script lang="ts" setup>


const isChanging = ref<Boolean>(false)
const tab = ref();

const { getOcrDataByStep } = useApis();
</script>
<style scoped lang="scss">
.instrumentModule-container {
  @include module-container;

  .module-title {
    @include module-title;
  }
}


.card-text-container {
  height: 85%;
  overflow-y: auto;

  .case-report-container {
    padding-top: 1rem;
  }
}
</style>
