<template>
  <div class="default-container">
    <v-app class="app-container">
      <SnackbarProvider ref="snackbarRef" />
      <!-- <div v-if="isLogin" class="logined-container">
        <div class="sidebar-container">
          <mainSidebar />
        </div>
        <div class="main-container">
          <NuxtPage />
        </div>
      </div>
      <NuxtPage v-else /> -->
      <div class="logined-container">
        <div class="sidebar-container">
          <mainSidebar />
        </div>
        <div class="main-container">
          <div class="top-container">
            <div class="route-style">
              <v-icon class="icon-style" @click="goBackFunc"
                >mdi-chevron-left</v-icon
              >
              <p>
                当前位置 :
                <strong>
                  {{ currentPath }}
                </strong>
              </p>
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
                    您已登陆</v-btn
                  >
                </template>
                <v-list density="compact" nav
                  ><v-list-item @click="logoutFunc" prepend-icon="mdi-logout">
                    退出登录
                  </v-list-item>
                </v-list>
              </v-menu>
            </div>
          </div>
          <NuxtPage />
        </div>
      </div>
    </v-app>
  </div>
</template>

<script lang="ts" setup>
import SnackbarProvider from "~/components/snackbarProvider.vue";
import mainSidebar from "~/components/mainSidebar.vue";
import { provideSnackbar } from "~/composables/useSnackbar";

const route = useRoute();
const router = useRouter();
const snackbarRef = provideSnackbar();

const isLogin = ref<boolean>(false);
const currentPath = ref<string | undefined>("");

const checkLogin = () => {
  isLogin.value = !!sessionStorage.getItem("token");
};

const goBackFunc = () => {
  if (route.query?.from === "/login") {
    return;
  } else if (window.history.length > 1) {
    router.back();
  }
};
const logoutFunc = () => {
  if (sessionStorage.getItem("token")) {
    sessionStorage.clear();
  }
  navigateTo("/login");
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
});
</script>
<style lang="scss" scoped>
.default-container {
  width: 100%;
  height: 100%;

  .app-container {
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
      width: 85%;
      height: 100vh;

      .top-container {
        @include flex-center-between;
        font-family: "NotoSansSC";
        font-weight: 300;
        .route-style {
          display: flex;
          gap: 1rem;
          margin: 0.75rem;
          .icon-style {
            background-color: white;
            border-radius: 4px;
          }
        }
        .user-container {
          display: flex;
          margin: 0.75rem;
          .user-icon {
            width: 2rem;
            height: 2rem;
            background-color: white;
            border-radius: 50%;
          }
        }
      }
    }
  }
}
</style>
