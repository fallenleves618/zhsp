<template>
  <ComonSnackbar />
  <div class="app-container">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script lang="ts" setup>
import ComonSnackbar from "~/components/comonSnackbar.vue";
</script>
<style lang="scss" scoped>
.app-container {
  height: 100%;
  background-image: url("~/assets/images/background.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
</style>
