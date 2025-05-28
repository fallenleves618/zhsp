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
                            hide-details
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
                            hide-details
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
                                    :icon="
                                        showPassword ? 'mdi-eye-off' : 'mdi-eye'
                                    "
                                    @click="showPassword = !showPassword"
                                />
                            </template>
                        </v-text-field>
                    </div>
                    <div style="width: 100%">
                        <div
                            style="
                                display: flex;
                                height: 20%;
                                margin-bottom: 10px;
                            "
                        >
                            <v-img
                                alt="验证码图片"
                                position="left"
                                @click="getCode"
                                :src="imageSrc"
                            >
                            </v-img>
                            <span style="margin-left: 10px"
                                >{{ remainTimes }}秒后自动刷新</span
                            >
                        </div>
                        <v-text-field
                            width="50%"
                            hide-details
                            color="secondary"
                            v-model="codeInput"
                            :loading="loginLoading"
                            :disabled="loginLoading"
                            density="compact"
                            label="验证码"
                            variant="outlined"
                        >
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

const { loginByAccount, getVerificationCode } = useApis();

const user = ref<{ name: string; password: string }>({
    name: "",
    password: "",
});
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const showPassword = ref<boolean>(false);
const loginLoading = ref<boolean>(false);

const router = useRouter();
const loginFunc = async () => {
    let formData = new FormData();
    if (
        user.value.name &&
        user.value.password &&
        codeInput.value &&
        keyGet.value
    ) {
        // formData.append("username", user.value.name);
        // formData.append("password", user.value.password);
        const UserData = {
            username: user.value.name,
            password: user.value.password,
            key: keyGet.value,
            code: codeInput.value,
        };
        loginLoading.value = true;
        try {
            const response = await loginByAccount(UserData);
            if (!response.data.success) {
                if (response.data.code === 9999) {
                    // showSnackbar({
                    //     message: `${response.data.msg}`,
                    //     type: "error",
                    // });
                    $toast.error(response.data.msg);
                }
            } else {
                // showSnackbar({
                //     message: "登录成功",
                //     type: "success",
                // });
                $toast.success("登录成功");
                router.push("mainDashboard");
                sessionStorage.setItem("userName", user.value.name);
                sessionStorage.setItem("token", response.data.data.token);
            }
        } catch (e) {
            console.error("login.vue: loginByAccount", e);
            // showSnackbar({
            //     message: "登陆失败，请重试",
            //     type: "error",
            //     duration: 2000,
            // });
            $toast.error("登陆失败，请重试");
        }
        user.value.name = "";
        user.value.password = "";
        codeInput.value = "";
        loginLoading.value = false;
    }
};

const imageSrc = ref<string>("#");
const keyGet = ref<string>("");
const codeInput = ref<string>("");
const counter = ref<NodeJS.Timeout | number | null>(null);
const getCode = async () => {
    try {
        const response = await getVerificationCode();
        imageSrc.value = response.data.data.image;
        keyGet.value = response.data.data.key;
        // console.log("getcode", response.data);
        // console.log("imageSrc", imageSrc.value);
        // console.log("codeKey", keyGet.value);
        restCounter();
    } catch (e) {
        console.error("login.vue:  getVerificationCode", e);
    }
};

const remainTimes = ref<number>(60);
const restCounter = () => {
    if (counter) {
        clearInterval(counter.value as number);
    }

    remainTimes.value = 60;

    counter.value = setInterval(() => {
        remainTimes.value--;
        if (remainTimes.value <= 0) {
            clearInterval(counter.value as number);
            getCode();
        }
    }, 1000);
};

onMounted(() => {
    getCode();
});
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
