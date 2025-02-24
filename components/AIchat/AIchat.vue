<template>
  <div>
    <!-- 按钮用于打开 WinBox -->
    <button @click="openWinBox">打开 WinBox</button>

    <!-- WinBox 组件 -->
    <VueWinBox
      ref="winboxRef"
      class="winbox"
      :options="winBoxOptions"
      @close="handleClose"
    >
      <!-- WinBox 的内容 -->
      <v-virtual-scroll
        ref="scrollbar"
        class="scroll"
        :items="chatContext.messages"
      >
        <template v-slot:default="{ item }">
          <div class="person" v-if="item.type === 3">
            <v-avatar
              image="@/assets/images/chat/user.png"
              size="x-large"
            ></v-avatar>
            <v-chip
              class="ma-2 chip"
              label
              color="rgb(67, 153, 238)"
              height="comfortable"
              size="large"
              elevation="2"
              style="height: auto"
            >
              {{ item.text }}
            </v-chip>
          </div>
          <div class="bot" v-else>
            <v-avatar
              image="@/assets/images/chat/chat.png"
              size="x-large"
            ></v-avatar>
            <v-chip
              class="ma-2 chip"
              label
              color="black"
              height="comfortable"
              size="large"
              elevation="2"
              style="height: auto"
            >
              <div
                class="markdown-content"
                v-html="parseMarkdown(item.text)"
              ></div>
            </v-chip>
          </div>
        </template>
      </v-virtual-scroll>
      <div class="footer">
        <div class="bottom">
          <div class="type">
            <v-btn
              :class="{ ask: true, active: isQuery === false ? true : false }"
              @click="isQuery = false"
              >咨询模式</v-btn
            >
            <v-btn
              :class="{ query: true, active: isQuery === true ? true : false }"
              @click="isQuery = true"
              >阅卷模式</v-btn
            >
          </div>
          <v-textarea
            class="ask-input"
            label="您有什么想知道的，快来问问我"
            rows="4"
            v-model="chatContext.prompt"
            no-resize
            :hide-details="true"
            @keydown.enter.native.prevent="submitSSE"
          ></v-textarea>
        </div>
      </div>
    </VueWinBox>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { VueWinBox } from "vue-winbox";
import { useApis } from "~/utils/apis";
import type { ChatContext } from "./AIchatInterface";
import type { EventSourceMessage } from "@microsoft/fetch-event-source";
import { marked } from "marked";

const { showSnackbar } = useSnackbar();
const router = useRouter();
const route = useRoute();

const winboxRef = ref();
const winBoxOptions = {
  title: "AI智能助手", // 窗口标题
  width: "350px", // 窗口宽度
  minwidth: "300px",
  height: "700px", // 窗口高度
  minheight: "400px",
  x: "77%", // 窗口水平位置
  overflow: true, // 允许触碰墙
  class: "winbox",
  max: false,
  min: false,
  fullscreen: false,
};

const chatContext = reactive<ChatContext>({
  prompt: "",
  messages: [],
  eventSoure: null, //SSE对象
  historyRecord: [], //历史记录
});
const waitChat = ref<Boolean>(false);
const isQuery = ref<Boolean>(true);
const isLoading = ref<Boolean>(false);
const doc_title = reactive([]);

// ----- 网络请求
const { getChatHistory } = useApis();

const openWinBox = () => {
  if (winboxRef.value) {
    winboxRef.value.open();
  }
};

const handleClose = () => {
  console.log("这个是关闭了");
};

const changeToQuery = () => {
  isQuery.value = true;
};

const changeToAsk = () => {
  isQuery.value = false;
};
// ------------- 对接SSE接口 ---------------
//------------初始化SSE,若能用到,就把挂载前的函数起用--------------
const initSSE = () => {
  if (!window.EventSource) {
    showSnackbar({
      type: "error",
      message: "该浏览器不支持SSE",
    });
    return;
  }
  //机器人的第一条信息
  const _firstMessage = {
    text: "你好，我是AI智能助手，有什么可以帮助您？",
    type: 2,
  };
  chatContext.messages.push(_firstMessage);
};
//-------------初始化结束---------------
//发送SSE
const submitSSE = () => {
  if (!window.EventSource) {
    showSnackbar({
      type: "error",
      message: "该浏览器不支持AI对话，请使用最新版本的浏览器",
    });
    return;
  }
  if (chatContext.prompt === "") {
    showSnackbar({
      type: "info",
      message: "信息不能为空",
    });
    return;
  }
  waitChat.value = true;
  chatContext.messages.push({
    text: chatContext.prompt,
    type: 3,
  });
  //   // Todo
  //   chatContext.historyRecord.push({ "user": chatContext.prompt });
  const _formData = new FormData();
  _formData.append("prompt", chatContext.prompt);
  _formData.append("case_id", route.query.id as string);

  const _controller = new AbortController();

  //创建空白的assistant,接受chat的返回消息
  let _ans = { text: "", type: 4 };
  chatContext.messages.push(_ans);

  let _url = isQuery.value ? "ask" : "query";
  console.log("这个是_url", _formData.get("case_id"));

  const { ChatStart } = useEventSource();
  const _options = {
    body: _formData,
    signal: _controller.signal,
    onOpen: (response: Response) => {
      console.log("已经成功开启SSE");
    },
    onMessage: (event: EventSourceMessage) => {
      //这里处理信息
      isLoading.value = true;
      const _data = JSON.parse(event.data);

      //说明不是第一次对话
      if (chatContext.messages.length > 2) {
        for (let reference of _data.references) {
          let _stepPage = reference.doc_title.split("-")[0];
          let newItem = { start_page: _stepPage };

          let _exists = doc_title.some((item) => item.start_page === _stepPage);
          if (!_exists) doc_title.push(newItem);
        }
        // Todo 这里写调用仓库的代码
        // store.commit("SET_POSITIONS",doc_title)
      }
    },
    onClose: () => {
      console.log("连接已关闭");
      waitChat.value = false;
      if (chatContext.eventSoure) {
        _controller.abort();
        chatContext.eventSoure = null;
      }
      isLoading.value = false;
      chatContext.prompt = "";
      console.log(doc_title);
    },
    onError: (error: any) => {
      showSnackbar({
        type: "error",
        message: "与服务器连接失败，请稍后重试",
      });
    },
  };
  ChatStart(_url as "ask" | "query", _options);
};
const scrollToBottom = () => {
  // 获取 scroll 容器并设置滚动位置
  const _scrollbar = ref();
  if (_scrollbar.value) {
    // 等待下一次 DOM 更新完成后再滚动
    _scrollbar.value.wrap.scrollTop = _scrollbar.value.wrap.scrollHeight;
  }
};
//获取历史请求的数据
const getHistory = async (type: number) => {
  try {
    const _res = await getChatHistory("114514" as string, type);

    const _data = _res.data;
    chatContext.messages = _data;
    scrollToBottom();
  } catch (e) {
    showSnackbar({
      type: "error",
      message: "获取历史会话记录失败,请刷新页面重试",
    });
  }
};
const changeType = async (type: number) => {
  if (type === 1) {
    if (isQuery.value === false) return;
    isQuery.value = false;
    await getHistory(1);
  }
  if (type === 2) {
    if (isQuery.value === true) return;
    isQuery.value = true;
    await getHistory(2);
  }
};
const parseMarkdown = (text: string) => {
  marked.setOptions({
    breaks: true,
  });

  return marked.parse(text || "");
};
onMounted(() => {
  initSSE();
  //此处无需要用到历史记录
  getHistory(2);
});
</script>
<style lang="scss">
.winbox {
  border-radius: 5px;

  // 滚动条
  .scroll {
    .person {
      display: flex;
      flex-direction: row-reverse;
    }

    .bot {
      display: flex;
    }

    .chip {
      flex-wrap: wrap;
      text-wrap: inherit;
    }
  }

  .wb-header {
    height: 60px;
    border-radius: 5px 5px 0 0;

    .wb-drag {
      background-image: url("/assets/images/chat/chat-header.png");
      background-size: cover;
      background-position: center;
      color: rgb(50, 50, 50);

      .wb-title {
        margin-left: 5px;
        font-size: 16px;
        font-weight: 600;
        line-height: 60px;
      }
    }
  }

  .wb-body {
    top: 60px;
    display: flex;
    flex-direction: column;
    height: calc(100% - 60px);
    /* 减去标题栏高度 */
  }

  .wb-min,
  .wb-max,
  .wb-full {
    display: none;
  }

  .wb-e {
    right: -10px;
  }

  // 页脚部分
  .footer {
    margin: 5px;
    border-radius: 10px 10px 0 0;
    box-shadow: 2px 2px 20px 2px rgba(202, 207, 209, 0.8);
    flex-shrink: 0;
    /* 防止 footer 被压缩 */

    .type {
      .v-btn {
        border-radius: 0;
        border: none;
        box-shadow: none;
        width: 50%;
      }

      // 咨询模式按钮
      .ask {
        border-radius: 10px 0 0 0;

        &:not(.active) {
          background-color: rgb(245, 245, 245);
        }
      }

      // 阅读模式按钮
      .query {
        border-radius: 0 10px 0 0;

        &:not(.active) {
          background-color: rgb(245, 245, 245);
        }
      }
    }

    .ask-input {
      /* 根据需要调整样式 */
    }
  }
}
</style>
