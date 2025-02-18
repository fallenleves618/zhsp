<template>
  <div class="similarCaseModule-container">
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title"> 相关法律 </span>
      </template>
    </v-card>
    <v-card width="100%" height="49.5%">
      <template #title>
        <span class="module-title"> 类案推送 </span>
      </template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.similarCaseModule-container {
  @include module-container;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  .module-title {
    @include module-title;
  }
}
</style>
