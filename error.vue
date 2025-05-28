<script setup lang="ts">
defineProps({
  error: Object,
});

const handleError = () => clearError({ redirect: "/login" });
</script>

<template>
  <div class="error-container">
    <h2 class="error-code">{{ error?.statusCode }}</h2>
    <!-- <h2 class="error-code">{{ error}}</h2> -->
    <p class="error-content">
      请点击下方按钮清除错误，如果依旧不行，请联系管理员
    </p>
    <p>
      {{ error }}
    </p>
    <!-- <button class="error-btn" @click="handleError">清除错误</button> -->
    <v-btn class="error-btn" @click="handleError">清除错误</v-btn>
  </div>
</template>

<style lang="scss" scoped>
.error-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  background: url("~/assets/images/background.png") 100% 100% no-repeat;
  .error-code {
    font-family: "AlibabaPuHuiTi";
    font-weight: 900;
    font-size: 8rem;
  }

  .error-content {
    font-family: "AlibabaPuHuiTi";
    font-weight: 400;
    font-size: 2rem;
  }
  .error-btn {
    font-family: "AlibabaPuHuiTi";
    font-weight: 300;
    font-size: 1.5rem;
  }
}
</style>
