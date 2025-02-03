<template>
  <v-snackbar></v-snackbar>
</template>

<script lang="ts" setup>
const snackData = ref({
  show: false,
  message: "",
  color: "primary",
  timeout: 3000,
});

const showSnackBar = (message: string, type = "info", timeout: number) => {
  snackData.value.message = message;
  snackData.value.color =
    type === "success"
      ? "green"
      : type === "error"
      ? "red"
      : type === "warning"
      ? "orange"
      : "blue";
  snackData.value.timeout = timeout;
  snackData.value.show = true;
};

provide("snackData", showSnackBar);
</script>
<style lang="scss" scoped></style>
