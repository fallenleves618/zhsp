<template>
  <div class="fileMouduleSide-container">
    <div class="btn-container">
      <v-btn
        block
        size="x-large"
        variant="text"
        prepend-icon="mdi-book-open-page-variant-outline"
      >
        <template #default> <span class="btn-title">阅读</span></template>
      </v-btn>
      <v-btn
        block
        size="x-large"
        variant="text"
        prepend-icon="mdi-book-open-page-variant-outline"
      >
        <template #default> <span class="btn-title">阅读</span></template>
      </v-btn>
      <v-btn
        block
        size="x-large"
        variant="text"
        prepend-icon="mdi-book-open-page-variant-outline"
      >
        <template #default> <span class="btn-title">阅读</span></template>
      </v-btn>
      <v-btn
        block
        size="x-large"
        variant="text"
        prepend-icon="mdi-book-open-page-variant-outline"
      >
        <template #default> <span class="btn-title">阅读</span></template>
      </v-btn>
      <v-btn
        block
        size="x-large"
        variant="text"
        prepend-icon="mdi-book-open-page-variant-outline"
      >
        <template #default> <span class="btn-title">阅读</span></template>
      </v-btn>
    </div>
  </div>
</template>
<script setup lang="ts"></script>
<style lang="scss" scoped>
.fileMouduleSide-container {
  width: 100%;
  height: 100%;
  @include flex-column-center-start;
  .btn-container {
    width: 80%;
    .btn-title {
      font-family: NotoSansSC;
      font-weight: 600;
    }
  }
}
</style>
