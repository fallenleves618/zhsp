<template>
  <div class="app-container">
    <SnackbarProvider ref="snackbarRef" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script lang="ts" setup>
import SnackbarProvider from "~/components/snackbarProvider.vue";
import { provideSnackbar } from "~/composables/useSnackbar";

const snackbarRef = provideSnackbar();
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
