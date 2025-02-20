<template>
  <div class="readerModule-container">
    <v-card width="100%" height="49.5%">
      <v-card-title class="card-title">
        <span class="module-title"> 内容识别 </span>
      </v-card-title>
      <v-card-text class="card-item-text">
        {{ ocrContent }}
      </v-card-text>
    </v-card>
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title">内容小结 </span>
      </template>
      <v-card-item class="card-item-text">
        <v-textarea
          style="margin-top: 2%"
          rows="12"
          variant="outlined"
          v-model="ocrContentGet"
        ></v-textarea>
      </v-card-item>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
interface props {
  ocrContent: string;
  summaryContent: string;
}
const props = defineProps<props>();
const ocrContentGet = ref<string>("");
watch(
  () => props.summaryContent,
  (newVal: string) => {
    ocrContentGet.value = newVal;
  }
);
onMounted(() => {});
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
    height: 85%;
    white-space: pre-line; /* 处理 \n 为换行 */
    font-size: 1rem;
    overflow: auto;
  }
}
</style>
