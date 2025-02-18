<template>
  <div class="similarCaseSearch-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 类案搜索 </span>
      </template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.similarCaseSearch-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
