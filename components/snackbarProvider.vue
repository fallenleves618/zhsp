<script setup>
// 消息队列
const messages = ref([]);
const visible = ref(false);
const currentMessage = ref(null);

// 显示消息
const showMessage = (message) => {
  messages.value.push(message);
  if (!visible.value) {
    displayNext();
  }
};

// 依次显示队列中的消息
const displayNext = () => {
  if (messages.value.length > 0) {
    currentMessage.value = messages.value.shift();
    visible.value = true;
    setTimeout(() => {
      visible.value = false;
      setTimeout(displayNext, 300);
    }, currentMessage.value.duration || 3000);
  }
};

// 颜色映射
const typeColors = {
  success: "green",
  error: "red",
  warning: "orange",
  info: "blue",
};

// 暴露方法
defineExpose({ showMessage });
</script>

<template>
  <v-snackbar
    :color="typeColors[currentMessage?.type] || 'info'"
    class="snackbar-style"
    v-model="visible"
    :timeout="currentMessage?.duration || 300"
    location="top"
  >
    <v-alert
      class="alert-style"
      :type="currentMessage?.type || 'info'"
      :color="typeColors[currentMessage?.type] || 'info'"
    >
      {{ currentMessage?.message }}
    </v-alert>
  </v-snackbar>
</template>

<style scoped lang="scss">
.snackbar-style {
  .alert-style {
    padding: 0;
  }
}
</style>
