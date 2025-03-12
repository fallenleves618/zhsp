<template>
  <div class="mainSidebar-container">
    <div class="side-title-container">
      <div class="title-container">
        <img class="title-img" src="~/assets/images/icons/title.png" alt="" />
        <span class="title-word">规律未来</span>
      </div>
      <div class="sys-word">智能检察系统</div>
    </div>
    <div class="side-type">
      <mainDashSide v-if="isDashboard" />
      <fileModuleSide v-else />
    </div>
  </div>
</template>
<script setup lang="ts">
import mainDashSide from "./mainDashSide.vue";
import fileModuleSide from "./fileModuleSide.vue";
import { useEncryption } from "~/utils/encryption";
const isDashboard = ref<boolean>(true);
const route = useRoute();

const checkCurrentPath = () => {
  const currentName = route.name as string;
  // console.log('route.name', route.name);
  if (currentName === "mainDashboard") {
    isDashboard.value = true;
  } else if (currentName === "fileModules") {
    isDashboard.value = false;
  }
};
onMounted(() => {
  checkCurrentPath();
  watch(
    () => route.path,
    () => {
      checkCurrentPath();
    }
  );
});
</script>

<style lang="scss" scoped>
.mainSidebar-container {
  height: 100%;
  overflow: hidden;
  @include flex-column-center-start;
  background-image: url("~/assets/images/sidebar.png");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  .side-title-container {
    width: 90%;
    @include flex-column-start-start;
    // margin-top: 0.5rem;
    gap: 0.5rem;
    .title-container {
      display: flex;
      align-items: center;
      margin-top: 0.5rem;
      // margin-bottom: 1rem;
      .title-img {
        width: 15%;
        margin-right: 0.5rem;
      }
      .title-word {
        font-size: 1rem;
        font-weight: 600;
        color: $primary-color;
      }
    }
    .sys-word {
      color: black;
      font-size: 1.5rem;
      font-weight: 600;
      margin-left: 1rem;
    }
  }
  .side-type {
    width: 100%;
  }
}
</style>
