<template>
  <div class="analyzeModule-container">
    <v-card width="100%" height="100%">
      <template #title> <span class="module-title"> 分析结果 </span></template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.analyzeModule-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
