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
            <v-select
              :disabled="loginLoading"
              :loading="loginLoading"
              label="单位"
              density="compact"
              color="#4298EE"
              variant="outlined"
              v-model:model-value="selectNode"
              :items="unitTree"
              item-title="NodeText"
              item-value="NodeId"
            >
            </v-select>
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
// import { useSnackbar } from "~/composables/useSnackbar";
const { $toast } = useNuxtApp();
//@ts-ignore
import JSEncrypt from "jsencrypt/bin/jsencrypt.min.js";
// @ts-expect-error: 不要报错, 没有type
import { sm3 } from "sm-crypto";
import type { LoginAYParams } from "~/utils/apisTypes";
const { loginByAccount, loginAY } = useApis();
const unitTree = [
  {
    xh: "410500",
    dwjc: "安检",
    dwjb: "3",
    NodeText: "【测试版】安阳市院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410500",
    PNodeId: "410000",
    dwqc: "安阳市人民检察院",
    Flag: "1",
    tyshxydm: "114105000055777304",
  },
  {
    xh: "410502",
    dwjc: "安文检",
    dwjb: "4",
    NodeText: "【测试版】文峰区院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410502",
    PNodeId: "410500",
    dwqc: "安阳市文峰区人民检察院",
    Flag: "1",
    tyshxydm: "114105020055860043",
  },
  {
    xh: "410503",
    dwjc: "安北检",
    dwjb: "4",
    NodeText: "【测试版】北关区院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410503",
    PNodeId: "410500",
    dwqc: "安阳市北关区人民检察院",
    Flag: "1",
    tyshxydm: "114105030055903456",
  },
  {
    xh: "410505",
    dwjc: "安殷检",
    dwjb: "4",
    NodeText: "殷都区院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410505",
    PNodeId: "410500",
    dwqc: "安阳市殷都区人民检察院",
    Flag: "1",
    tyshxydm: "11410504005594290H",
  },
  {
    xh: "410506",
    dwjc: "龙安区院",
    dwjb: "4",
    NodeText: "【测试版】龙安区院",
    dwsx: "0",
    NodeId: "410506",
    PNodeId: "410500",
    Flag: "1",
  },
  {
    xh: "410522",
    dwjc: "安县检",
    dwjb: "4",
    NodeText: "【测试版】安阳县院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410522",
    PNodeId: "410500",
    dwqc: "安阳县人民检察院",
    Flag: "1",
    tyshxydm: "11410522005602545D",
  },
  {
    xh: "410523",
    dwjc: "安汤检",
    dwjb: "4",
    NodeText: "【测试版】汤阴县院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410523",
    PNodeId: "410500",
    dwqc: "汤阴县人民检察院",
    Flag: "1",
    tyshxydm: "1141052300561743XB",
  },
  {
    xh: "410526",
    dwjc: "安滑检",
    dwjb: "4",
    NodeText: "【测试版】滑县院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410526",
    PNodeId: "410500",
    dwqc: "滑县人民检察院",
    Flag: "1",
    tyshxydm: "11410526005612233N",
  },
  {
    xh: "410527",
    dwjc: "安内检",
    dwjb: "4",
    NodeText: "【测试版】内黄县院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410527",
    PNodeId: "410500",
    dwqc: "内黄县人民检察院",
    Flag: "1",
    tyshxydm: "11410527005622116E",
  },
  {
    xh: "410581",
    dwjc: "安林检",
    dwjb: "4",
    NodeText: "【测试版】林州市院",
    dwlb: "null",
    dwsx: "0",
    NodeId: "410581",
    PNodeId: "410500",
    dwqc: "林州市人民检察院",
    Flag: "1",
    tyshxydm: "11410581005607231H",
  },
];
const user = ref<{ name: string; password: string }>({
  name: "",
  password: "",
});
// const { showSnackbar } = useSnackbar();
const showPassword = ref<boolean>(false);
const loginLoading = ref<boolean>(false);
// const rsaPublicKey =
//   "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCSwX2rvj452a8JP6RcssoqPmQH5lXgVM4TZE/RsGiO\n" +
//   "wk0waLhCAMA4Q/vnoy88nsl6QPyTC/kG8JedHjFnjcwcN1Z7cORY1MkruO5urGfNMXeMnvGTb969\n" +
//   "PYRiOYvyvzHJgjB/IVDOD8HFhhfeT9tncBo/a8ceinXWkfvMBbsH1QIDAQAB";

const rsaPublicKey =
  "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCLiaGnKgHwsl0zyGQV7MR5rFyMGVpMDptOnybRYX42MXtsWNP+VHD1k4lu9tKRiwYLsy5UjWZmYndVmeToyD3MK7Apx2SoMivPZydl4Cm9OMRCN1pERVMH9wmHxDh4ly6fmSaLSpc969tqA2vAQ7nfWKa4YD3XMJ8rbWmPql23qwIDAQAB";

import { Buffer } from "buffer";
const selectNode = ref();
const encodePassword = (): LoginAYParams => {
  const encrypt = new JSEncrypt();
  const dlbm = user.value.name;
  encrypt.setPublicKey(rsaPublicKey);
  const kl = user.value.password ? encrypt.encrypt(user.value.password) : "";
  const jmkl = sm3(user.value.password.trim()).toUpperCase();
  const data = encrypt.encrypt(Date.now());
  console.log("dlbm", dlbm);
  console.log("kl", kl);
  console.log("jmkl", jmkl);
  console.log("data", data);
  const params: LoginAYParams = {
    data,
    dlbm,
    jmkl,
    kl,
    dwbm: selectNode.value,
  };
  return params;
};

const router = useRouter();
const loginFunc = async () => {
  if (user.value.name === "" || user.value.password === "") {
    // showSnackbar({
    //   message: "用户名和密码不可为空",
    //   type: "warning",
    // });
    $toast.warning("用户名和密码不可为空");
    return;
  }
  try {
    loginLoading.value = true;
    const loginParams: LoginAYParams = encodePassword();
    const response = await loginAY(loginParams);
    console.log("loginAY", response);
    if (response.data.code === 200) {
      // showSnackbar({
      //   message: "登录成功",
      //   type: "success",
      // });
      $toast.success("登录成功");
      router.push("mainDashboard");
      sessionStorage.setItem("userName", user.value.name);
      sessionStorage.setItem("token", response.data.data);
    } else {
      // showSnackbar({
      //   message: response.data.message,
      //   type: "error",
      // });
      $toast.error(response.data.message);
    }
  } catch (e) {
    // showSnackbar({
    //   message: "登录失败，请重试",
    //   type: "error",
    // });
    $toast.error("登录失败，请重试");
    console.error("loginAY", e);
  }
  user.value.name = "";
  user.value.password = "";
  loginLoading.value = false;
};

// const loginFunc = async () => {
//   let formData = new FormData();
//   if (user.value.name && user.value.password) {
//     formData.append("loginId", user.value.name);
//     const encrypt = new JSEncrypt();
//     encrypt.setPublicKey(rsaPublicKey);
//     const _encryptedPassword = encrypt.encrypt(user.value.password);
//     formData.append("password", _encryptedPassword);
//     loginLoading.value = true;
//     try {
//       const response = await loginByAccount(formData);
//       if (response.data.code !== 200) {
//         showSnackbar({
//           message: "账户或密码错误",
//           type: "error",
//         });
//       } else {
//         showSnackbar({
//           message: "登录成功",
//           type: "success",
//         });
//         router.push("mainDashboard");
//         sessionStorage.setItem("userName", user.value.name);
//         sessionStorage.setItem("token", response.data.data);
//       }
//     } catch (e) {
//       console.error("login.vue: loginByAccount", e);
//       showSnackbar({
//         message: "登陆失败，请重试",
//         type: "error",
//       });
//     }
//     user.value.name = "";
//     user.value.password = "";
//     loginLoading.value = false;
//   }
// };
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
