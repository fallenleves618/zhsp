<template>
  <div class="readerModule-container">
    <v-card width="100%" height="49.5%">
      <v-card-title class="card-title">
        <span class="module-title"> 内容识别 </span>
      </v-card-title>
      <v-card-item class="card-item-text">
        {{ ocrContent }}
      </v-card-item>
    </v-card>
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title">内容小结 </span>
      </template>
      <v-card-item class="card-item-text">
        {{ summaryContent }}
      </v-card-item>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
interface props {
  ocrContent: string | undefined;
  summaryContent: string | null;
}
defineProps<props>();
</script>
<style scoped lang="scss">
.readerModule-container {
  @include module-container;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .card-title {
    height: 12%;
    .module-title {
      @include module-title;
    }
  }
  .card-item-text {
    height: 80%;
    white-space: pre-line; /* 处理 \n 为换行 */
    overflow: auto;
  }
}
</style>
