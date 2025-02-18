<template>
  <div class="legalSearchOut-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 法律检索 </span>
      </template>
    </v-card>
  </div>
</template>

<script lang="ts" setup></script>
<style scoped lang="scss">
.legalSearchOut-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
