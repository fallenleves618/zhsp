<template>
  <div class="pdfShow-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 文件原件 </span>
      </template>
      pdfShow-container
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.pdfShow-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
