<template>
  <div class="visualizationModule-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 可视化 </span>
      </template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.visualizationModule-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
