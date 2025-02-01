<script setup lang="ts">
const props = defineProps({
  error: Object,
});

const handleError = () => clearError({ redirect: "/login" });
</script>

<template>
  <div>
    <h2>{{ error?.statusCode }}</h2>
    <p>请重试，如果依旧不行，请联系管理员</p>
    <button @click="handleError">清除错误</button>
  </div>
</template>
