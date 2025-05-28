<script setup lang="ts">
type MessageType = {
  message: string;
  type: "success" | "info" | "error" | "warning";
  duration: number ;
};
// 消息队列
const messages = ref<MessageType[]>([]);
const visible = ref<boolean>(false);
const currentMessage = ref<MessageType>({
  message: "",
  type: "info",
  duration: 5000,
});

// 显示消息
const showMessage = (message: MessageType) => {
  messages.value.push(message);
  if (!visible.value) {
    displayNext();
  }
};

// 依次显示队列中的消息
const displayNext = () => {
  if (messages.value.length > 0) {
    const nextMessage = messages.value.shift();
    if (!nextMessage) {
      return;
    }
    currentMessage.value = nextMessage;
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
    :timeout="currentMessage?.duration || 5000"
    location="top"
  >
    <v-alert
      class="alert-style"
      :type="currentMessage?.type || 'info'"
      :color="typeColors[currentMessage?.type] || 'info'"
    >
      {{ currentMessage?.message }}
    </v-alert>
     <template v-slot:actions>
        <v-btn
          color="blue"
          variant="text"
          @click="visible= false"
        >
          Close
        </v-btn>
      </template>
  </v-snackbar>
</template>

<style scoped lang="scss">
.snackbar-style {
  .alert-style {
    padding: 0;
  }
}
</style>
