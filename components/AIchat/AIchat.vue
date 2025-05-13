<template>
    <!-- 按钮用于打开 WinBox -->
    <!-- 修改后的模板 -->
    <div
        v-if="!winboxVisible"
        @mousedown="startDragIcon"
        @click="openWinBox"
        style="position: fixed; width: 70px; cursor: grab"
        :style="{
            left: dragIcon.left + '%',
            top: dragIcon.top + '%',
            transition: dragIcon.isDraging ? 'none' : 'all 0.2s ease',
        }"
    >
        <img
            src="/assets/images/chat/chat.png"
            class="winbox-btn"
            :style="{ cursor: dragIcon.isDraging ? 'grabbing' : 'grab' }"
            style="pointer-events: none; width: 100%"
            alt=""
        />
    </div>

    <!-- WinBox 组件 -->
    <VueWinBox
        ref="winboxRef"
        :options="winBoxOptions"
        @close="handleClose"
        v-else
    >
        <!-- WinBox 的内容 -->
        <v-virtual-scroll
            class="scroll"
            ref="virtualScrollRef"
            key="virtual-scroll"
            :items="chatContext.messages"
        >
            <template #default="{ item, index }">
                <div class="person" v-if="item.type === 3 || item.type === 1">
                    <v-avatar
                        image="@/assets/images/chat/user.png"
                        size="x-large"
                    ></v-avatar>
                    <v-card
                        class="ma-2 chip"
                        color="rgb(67, 153, 238)"
                        elevation="2"
                        style="height: auto"
                    >
                        <v-card-text>
                            {{ item.text }}
                        </v-card-text>
                    </v-card>
                </div>
                <div class="bot" v-else>
                    <v-avatar
                        image="@/assets/images/chat/chat.png"
                        size="x-large"
                    ></v-avatar>
                    <v-card color="primary" elevation="2">
                        <template #text>
                            <div
                                style="height: auto; overflow-wrap: break-word"
                                v-html="parseMarkdown(item.text)"
                            ></div>
                        </template>
                    </v-card>
                </div>
            </template>
        </v-virtual-scroll>
        <div class="footer">
            <div class="bottom">
                <div class="type">
                    <v-btn
                        class="ask"
                        @click="changeType(1)"
                        :active="!isQuery"
                        :disabled="isLoadingSSE"
                        >咨询模式</v-btn
                    >
                    <v-btn
                        class="query"
                        :active="isQuery"
                        @click="changeType(2)"
                        :disabled="isLoadingSSE"
                        >阅卷模式</v-btn
                    >
                </div>
                <v-textarea
                    class="ask-input"
                    label="您有什么想知道的，快来问问我"
                    rows="4"
                    variant="solo"
                    v-model="chatContext.prompt"
                    no-resize
                    :hide-details="true"
                    @keydown.enter.prevent="submitSSE"
                    :disabled="isLoadingSSE"
                ></v-textarea>
                <v-btn
                    color="secondary"
                    :disabled="isLoadingSSE"
                    style="position: fixed; bottom: 10px; right: 10px"
                    @click="submitSSE"
                >
                    <v-icon v-if="!isLoadingSSE">mdi-send</v-icon>
                    <v-progress-circular
                        v-else
                        indeterminate
                        size="24"
                        width="2"
                        color="white"
                    />
                </v-btn>
            </div>
        </div>
    </VueWinBox>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { VueWinBox } from "vue-winbox";
import { useApis } from "~/utils/apis";
import type { ChatContext } from "./AIchatInterface";
import type { EventSourceMessage } from "@microsoft/fetch-event-source";
// @ts-ignore
import { marked } from "marked";
import { useEncryption } from "~/utils/encryption";
const { encode, decode } = useEncryption();
const { setEvidenceLists } = useEvidenceLists();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const router = useRouter();
const route = useRoute();
const queryId = decode(route.query.id as string);
// 小图标拖拽配置相关
const dragIcon = reactive({
    left: 60,
    top: 90,
    isDraging: false,
    isMoved: false,
    start: {
        x: 60,
        y: 90,
    },
    offset: {
        x: 0,
        y: 0,
    },
});

// winbox配置相关
const winboxRef = ref();
const winboxVisible = ref(false);
const winBoxOptions = ref({
    title: "AI智能助手", // 窗口标题
    width: "350px", // 窗口宽度
    minwidth: "300px",
    height: "700px", // 窗口高度
    minheight: "400px",
    x: "77%", // 窗口水平位置
    overflow: true, // 允许触碰墙
    class: "winbox",
    max: false,
    fullscreen: false,
    minimize: false,
});

const virtualScrollRef = ref();

const chatContext = reactive<ChatContext>({
    prompt: "",
    messages: [],
    eventSoure: null, //SSE对象
    historyRecord: [], //历史记录
});
// const waitChat = ref<boolean>(false);
const isQuery = ref<boolean>(true);
const isLoadingSSE = ref<boolean>(false);
const doc_title = ref<EvidenceListItem[]>([]);

// ----- 网络请求
const { getChatHistory } = useApis();
// ----- 网络请求（完成）

// ----- 小图标拖拽相关
const startDragIcon = (event: MouseEvent) => {
    dragIcon.isDraging = true;
    dragIcon.start.x = event.clientX;
    dragIcon.start.y = event.clientY;

    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    dragIcon.offset.x = event.clientX - rect.left; // 像素单位
    dragIcon.offset.y = event.clientY - rect.top; // 像素单位

    document.addEventListener("mousemove", onDragChat);
    document.addEventListener("mouseup", stopDragChat);
};
const onDragChat = (event: MouseEvent) => {
    if (!dragIcon.isDraging) return;

    const newLeft =
        ((event.clientX - dragIcon.offset.x) / window.innerWidth) * 100;
    const newTop =
        ((event.clientY - dragIcon.offset.y) / window.innerHeight) * 100;

    dragIcon.left = Math.max(0, Math.min(95, newLeft)); // 保留5%右边距
    dragIcon.top = Math.max(0, Math.min(95, newTop)); // 保留5%底边距
};

const stopDragChat = (event: MouseEvent) => {
    // 计算像素级移动距离（关键修正）
    const deltaX = event.clientX - dragIcon.start.x;
    const deltaY = event.clientY - dragIcon.start.y;
    const moveDistance = Math.sqrt(deltaX ** 2 + deltaY ** 2);

    dragIcon.isMoved = moveDistance > 5;

    document.removeEventListener("mousemove", onDragChat);
    document.removeEventListener("mouseup", stopDragChat);
};
// ----- 小图标拖拽相关（完成）
const openWinBox = (event: MouseEvent) => {
    if (dragIcon.isMoved) {
        event.stopPropagation();
        event.preventDefault();
        dragIcon.isMoved = false;
        return;
    }
    winBoxOptions.value.x = `${dragIcon.left}%`;
    winboxVisible.value = true;
};

const handleClose = () => {
    // dragIcon.left = (winboxRef.value.winbox.x / window.innerWidth) * 100;
    // dragIcon.top = (winboxRef.value.winbox.y / window.innerHeight) * 100;
    dragIcon.left = 60;
    dragIcon.top = 90;
    winboxVisible.value = false;
};
// ------------- 对接SSE接口 ---------------
//------------初始化SSE,若能用到,就把挂载前的函数起用--------------

import { useRuntimeConfig } from "#app";
import { fetchEventSource } from "@microsoft/fetch-event-source";
// interface EventSourceOptions {
//   body: FormData;
//   signal?: AbortSignal;
//   onOpen?: (response: Response) => void;
//   onMessage: (event: EventSourceMessage) => void;
//   onClose?: () => void;
//   onError?: (error: any) => void;
// }
const initSSE = () => {
    if (!window.EventSource) {
        // showSnackbar({
        //     type: "error",
        //     message: "该浏览器不支持SSE",
        // });
        $toast.error("该浏览器不支持SSE");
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
        // showSnackbar({
        //     type: "error",
        //     message: "该浏览器不支持AI对话，请使用最新版本的浏览器",
        // });
        $toast.error("该浏览器不支持AI对话，请使用最新版本的浏览器");
        return;
    }
    if (chatContext.prompt === "") {
        // showSnackbar({
        //     type: "info",
        //     message: "信息不能为空",
        // });
        $toast.error("信息不能为空");
        return;
    }
    // waitChat.value = true;
    isLoadingSSE.value = true;
    chatContext.messages.push({
        text: chatContext.prompt,
        type: 3,
    });
    //   chatContext.historyRecord.push({ "user": chatContext.prompt });
    // const _formData = new FormData();
    // _formData.append("prompt", chatContext.prompt);
    // _formData.append("case_id", queryId);
    const body = {
        prompt: chatContext.prompt,
        caseId: queryId,
    };
    const _bodyJson = JSON.stringify(body);

    chatContext.prompt = "";
    const _controller = new AbortController();

    //创建空白的assistant,接受chat的返回消息
    let _ans = { text: "", type: 4 };
    chatContext.messages.push(_ans);
    let chatType = isQuery.value ? "query" : "ask";

    const runtime = useRuntimeConfig();
    const commomBase = "/procuration/api/case";
    const url = runtime.public.backEndUrl + `${commomBase}/chat/` + chatType;

    // if (!(_formData instanceof FormData)) {
    //   throw new Error("请求体必须是 FormData 类型");
    // }
    fetchEventSource(url, {
        method: "POST",
        headers: {
            Authorization: sessionStorage.getItem("token") ?? "",
            accept: "text/event-stream",
            "Content-Type": "application/json", // 必须设置
        },
        openWhenHidden: true,
        signal: _controller.signal,
        body: _bodyJson,
        onopen: async (response) => {
            if (response.status >= 400) {
                throw new Error(`Server error:${response.status}`);
            }
            const contentType = response.headers.get("content-type");
            if (!contentType?.includes(`text/event-stream`)) {
                throw new Error(
                    "Invalid content-type,expected text/event-stream",
                );
            }
        },
        onmessage: (event: EventSourceMessage) => {
            // console.log("这个是开始对话的信息", JSON.parse(event.data));
            //这里处理信息
            isLoadingSSE.value = true;
            const _data = JSON.parse(event.data);

            //说明不是第一次对话
            if (chatContext.messages.length > 2) {
                for (let reference of _data.references) {
                    let _stepPage = reference.doc_title.split("-")[0];
                    let newItem = { start_page: Number(_stepPage) };

                    let _exists = doc_title.value.some(
                        (item: EvidenceListItem) =>
                            item.start_page === Number(_stepPage),
                    );
                    if (!_exists) doc_title.value.push(newItem);
                }
                // store.commit("SET_POSITIONS",doc_title)
            }
            chatContext.messages[chatContext.messages.length - 1].text +=
                _data.response;
            // nextTick(() => {
            //   scrollToBottom();
            // });
        },
        onclose: () => {
            // waitChat.value = false;
            _controller.abort();
            setEvidenceLists(doc_title.value);
            chatContext.eventSoure = null;
            isLoadingSSE.value = false;
            chatContext.prompt = "";
        },
        onerror: (error: any) => {
            // showSnackbar({
            //     type: "error",
            //     message: "与服务器连接失败，请稍后重试",
            // });
            $toast.error("与服务器连接失败，请稍后重试");
            _controller.abort();
            setEvidenceLists(doc_title.value);
            chatContext.eventSoure = null;
            isLoadingSSE.value = false;
            chatContext.prompt = "";
            throw new Error("与服务器连接失败", error);
        },
    });
    // const { ChatStart } = useEventSource();
    // const _options = {
    //   body: _formData,
    //   signal: _controller.signal,
    //   onOpen: (response: Response) => {},
    //   onMessage: (event: EventSourceMessage) => {
    //     // console.log("这个是开始对话的信息", JSON.parse(event.data));
    //     //这里处理信息
    //     isLoadingSSE.value = true;
    //     const _data = JSON.parse(event.data);

    //     //说明不是第一次对话
    //     if (chatContext.messages.length > 2) {
    //       for (let reference of _data.references) {
    //         let _stepPage = reference.doc_title.split("-")[0];
    //         let newItem = { start_page: Number(_stepPage) };

    //         let _exists = doc_title.value.some(
    //           (item: EvidenceListItem) => item.start_page === Number(_stepPage)
    //         );
    //         if (!_exists) doc_title.value.push(newItem);
    //       }
    //       // store.commit("SET_POSITIONS",doc_title)
    //     }
    //     chatContext.messages[chatContext.messages.length - 1].text +=
    //       _data.response;
    //     // nextTick(() => {
    //     //   scrollToBottom();
    //     // });
    //   },
    //   onClose: () => {
    //     // waitChat.value = false;
    //     _controller.abort();
    //     setEvidenceLists(doc_title.value);
    //     chatContext.eventSoure = null;
    //     isLoadingSSE.value = false;
    //     chatContext.prompt = "";
    //   },
    //   onError: (error: any) => {
    //     showSnackbar({
    //       type: "error",
    //       message: "与服务器连接失败，请稍后重试",
    //     });
    //     _controller.abort();
    //     setEvidenceLists(doc_title.value);
    //     chatContext.eventSoure = null;
    //     isLoadingSSE.value = false;
    //     chatContext.prompt = "";
    //   },
    // };
    // ChatStart(_url as "ask" | "query", _options);
};
//控制滚动
const scrollToBottom = () => {
    // 获取 scroll 容器并设置滚动位置
    // nextTick(() => {
    if (virtualScrollRef.value) {
        const lastIndex = chatContext.messages.length - 1;
        // console.log("testssts", lastIndex - 1);
        virtualScrollRef.value.scrollToIndex(lastIndex - 1);
        // console.log("test", lastIndex);
        // console.log(virtualScrollRef.value);
        // const container = document.querySelector(".scroll") as HTMLElement;
        // container?.scrollTo({
        //   top: container.scrollHeight,
        //   behavior: "smooth",
        // });
    }
    // });
};
//获取历史请求的数据
const getHistory = async (type: number) => {
    try {
        const _res = await getChatHistory(queryId, type);
        if (_res.data) {
            const _data = _res.data;
            chatContext.messages = _data;
            // scrollToBottom();
        } //
    } catch (e) {
        // showSnackbar({
        //     type: "error",
        //     message: "获取历史会话记录失败,请刷新页面重试",
        // });
        $toast.error("获取历史会话记录失败,请刷新页面重试");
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

// watch(
//   () => chatContext.messages,
//   () => {
//     scrollToBottom();
//   },
//   { deep: true }
// );
onMounted(() => {
    initSSE();
    getHistory(2);
    // scrollToBottom();
});

// 去其它页面先将这个组件删除掉
onBeforeRouteLeave((to, from, next) => {
    if (winboxRef.value) {
        winboxRef.value.winbox.close();
        winboxRef.value = null;
    }
    next();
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
        .wb-control {
            .wb-min {
                display: none;
            }
            .wb-full {
                display: none;
            }
        }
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
    }
}
</style>
