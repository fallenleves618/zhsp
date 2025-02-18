<template>
  <div class="readerModule-container">
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title"> 内容识别 </span>
      </template>
    </v-card>
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title">内容小结 </span>
      </template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.readerModule-container {
  @include module-container;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .module-title {
    @include module-title;
  }
}
</style>
