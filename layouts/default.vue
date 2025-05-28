<template>
  <div class="default-container">
    <v-app class="app-container">
      <SnackbarProvider ref="snackbarRef" />
      <div class="logined-container">
        <div v-if="isLogin" class="sidebar-container">
          <mainSidebar />
        </div>
        <div
          ref="mainContainerRef"
          class="main-container"
          :class="{ 'main-addition': !isLogin }"
        >
          <div v-if="isLogin" class="top-container">
            <div class="route-style">
              <!-- <v-btn variant="text" size="large" @click="goBackFunc">
                <template #prepend>
                  <v-icon class="icon-style">mdi-chevron-left </v-icon>
                </template>
                <span>返回</span>
              </v-btn> -->
              <p>
                当前位置 :
                <strong>
                  {{ currentPath }}
                </strong>
              </p>
              <span v-show="caseName"
                >案卷名称:
                <strong>
                  {{ caseName }}
                </strong>
              </span>
              <span v-show="caseSuspect"
                >嫌疑人:
                <strong>
                  {{ caseSuspect }}
                </strong>
              </span>
            </div>

            <div class="user-container">
              <v-menu>
                <template v-slot:activator="{ props }">
                  <v-btn
                    size="meduim"
                    append-icon="mdi-chevron-down"
                    prepend-icon="mdi-account-circle"
                    variant="text"
                    color="black"
                    v-bind="props"
                  >
                    您已登陆
                  </v-btn>
                </template>
                <v-list density="compact" nav>
                  <v-list-item @click="logoutFunc" prepend-icon="mdi-logout">
                    退出登录
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>
          </div>
          <NuxtPage />
          <div style="margin-top: 0px">
            深度合成服务算法备案号：网信算备440105758312001250015号
          </div>
        </div>
      </div>
    </v-app>
  </div>
</template>

<script lang="ts" setup>
import { useZoomScale } from "~/composables/useZoomScale";
const { setRootFontSize } = useZoomScale();
import SnackbarProvider from "~/components/snackbarProvider.vue";
import mainSidebar from "~/components/mainSidebar.vue";
import { provideSnackbar } from "~/composables/useSnackbar";
const { setEvidenceLists } = useEvidenceLists();
const { setProgersssUpdateStatus } = useUpdateStatus();
const route = useRoute();
const router = useRouter();
const snackbarRef = provideSnackbar();
const mainContainerRef = ref();
const caseName = route.query.caseName as string;
const caseSuspect = route.query.caseSuspect as string;
const isLogin = ref<boolean>(false);
const currentPath = ref<string | undefined>("");

useHead({
  titleTemplate: () => (caseName ? `${caseName}` : "智慧检察辅助系统"),
});

const checkLogin = () => {
  // console.log('route.path',route.path);
  if (route?.path !== "/login") {
    isLogin.value = true;
    // console.log('isLogin',isLogin.value);
  } else if (route?.path === "/login") {
    isLogin.value = false;
  }
  const token = sessionStorage.getItem("token");
  // isLogin.value = !!token;
  if (!token) {
    router.push("login");
  }
};

const goBackFunc = () => {
  if (route?.path === "/mainDashboard") {
    return;
  } else if (window.history.length > 1) {
    setEvidenceLists([]);
    setProgersssUpdateStatus(false);
    router.back();
  }
};
const logoutFunc = () => {
  if (sessionStorage.getItem("token")) {
    sessionStorage.removeItem("token");
  }
  if (sessionStorage.getItem("userName")) {
    sessionStorage.removeItem("userName");
  }
  router.push("/login");
};
const checkCurrentPath = () => {
  switch (route?.path) {
    case "/mainDashboard":
      return "案卷看板";
    case "/fileModules":
      return "案卷详情";
  }
};
onMounted(() => {
  checkLogin();
  currentPath.value = checkCurrentPath();
  // 初始设置
  setRootFontSize();

  // 监听窗口变化
  window.addEventListener("resize", setRootFontSize);
});
onBeforeUnmount(() => {
  window.removeEventListener("resize", setRootFontSize);
});
watch(
  () => route.path,
  () => {
    currentPath.value = checkCurrentPath();
    checkLogin();
  },
);
</script>
<style lang="scss" scoped>
.default-container {
  width: 100%;
  height: 100%;

  .app-container {
    position: relative;
    background-image: url("~/assets/images/background.png");
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
  }

  .logined-container {
    display: flex;

    .sidebar-container {
      width: 15%;
      height: 100vh;
    }

    .main-container {
      position: absolute;
      /* width: 100%; */
      left: 15%;
      top: 0;
      right: 0;
      bottom: 1.5rem;
      /* height: 96vh; */

      .top-container {
        @include flex-center-between;
        height: 2.5rem;
        font-weight: 400;

        .route-style {
          display: flex;
          align-items: center;
          gap: 4rem;
          margin: 0.75rem;

          .icon-style {
            background-color: white;
            border-radius: 4px;
          }
        }

        .user-container {
          display: flex;
          margin: 0.75rem;

          /* .user-icon {
            width: 2rem;
            height: 2rem;
            background-color: white;
            border-radius: 50%;
          } */
        }
      }
    }
    .main-addition {
      left: 0;
    }
  }
}
</style>
