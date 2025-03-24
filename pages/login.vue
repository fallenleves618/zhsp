<template>
  <div class="login-container">
    <v-card rounded="lg" variant="flat" class="card-outer">
      <div class="img-container">
        <img src="~/assets/images/login.png" alt="" />
      </div>
      <div class="input-container">
        <div class="input-in-container">
          <div class="title-container">
            <img
              class="title-img"
              src="~/assets/images/icons/title.png"
              alt=""
            />
            <span class="title-word">规律未来</span>
          </div>
          <div class="welcome-title">欢迎使用智能检察系统</div>
          <div>
            <v-text-field
              color="secondary"
              v-model="user.name"
              :loading="loginLoading"
              :disabled="loginLoading"
              density="compact"
              label="用户名"
              variant="outlined"
            ></v-text-field>
          </div>
          <div>
            <v-text-field
              @keydown.enter="loginFunc"
              color="secondary"
              v-model="user.password"
              :loading="loginLoading"
              :disabled="loginLoading"
              density="compact"
              :type="showPassword ? 'text' : 'password'"
              label="密码"
              variant="outlined"
            >
              <template #append-inner>
                <v-icon
                  size="18"
                  :icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
                  @click="showPassword = !showPassword"
                />
              </template>
            </v-text-field>
          </div>
          <div>
            <v-btn
              :loading="loginLoading"
              color="secondary"
              block
              @click="loginFunc"
              >登录</v-btn
            >
          </div>
        </div>
      </div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { useSnackbar } from "~/composables/useSnackbar";

const { loginByAccount } = useApis();

const user = ref<{ name: string; password: string }>({
  name: "",
  password: "",
});
const { showSnackbar } = useSnackbar();
const showPassword = ref<boolean>(false);
const loginLoading = ref<boolean>(false);

const router = useRouter();
const loginFunc = async () => {
  let formData = new FormData();
  if (user.value.name && user.value.password) {
    // formData.append("username", user.value.name);
    // formData.append("password", user.value.password);
    const UserData = {
      username: user.value.name,
      password: user.value.password,
    };
    loginLoading.value = true;
    try {
      const response = await loginByAccount(UserData);
      if (!response.data.success) {
        showSnackbar({
          message: "账户或密码错误",
          type: "error",
        });
      } else {
        router.push("mainDashboard");
        sessionStorage.setItem("userName", user.value.name);
        sessionStorage.setItem("token", response.data.data.token);
      }
    } catch (e) {
      console.error("login.vue: loginByAccount", e);
      showSnackbar({
        message: "登陆失败，请重试",
        type: "error",
        duration: 2000,
      });
    }
    user.value.name = "";
    user.value.password = "";
    loginLoading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.login-container {
  width: 100%;
  height: 100%;
  @include flex-center-center;

  .card-outer {
    width: 60%;
    height: 60%;
    display: flex;
    .img-container {
      width: 55%;
      height: 100%;
      @include flex-center-center;
      background: linear-gradient(180deg, #cfe7fd 0%, #d9efff 100%);
    }
    .input-container {
      width: 50%;
      display: flex;
      align-items: center;
      justify-content: center;

      .input-in-container {
        height: 80%;
        width: 85%;
        display: flex;
        flex-direction: column;
        gap: 6%;
      }
      .title-container {
        display: flex;
        align-items: center;
        .title-img {
          width: 7%;
          margin-right: 0.5rem;
        }
        .title-word {
          font-size: 1rem;
          font-weight: 600;
          color: $primary-color;
        }
      }
      .welcome-title {
        font-size: 1.25rem;
        font-weight: 600;
      }
    }
  }
}
</style>
