<template>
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
            :style="{ cursor: dragIcon.isDraging ? 'grabbing' : 'grab' }"
            style="pointer-events: none; width: 100%"
            alt=""
        />
    </div>
    <VueWinBox
        ref="winboxRef"
        :options="winBoxOptions"
        @close="handleClose"
        v-else
    >
        <v-virtual-scroll ref="listRef" :items="messagesGet">
            <template #default="{ item }">
                <div
                    v-if="item.type % 2 === 1"
                    style="
                        display: flex;
                        flex-direction: row-reverse;
                        padding: 0.5rem;
                    "
                >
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
                <div
                    v-if="item.type % 2 === 0"
                    style="display: flex; padding: 0.5rem"
                >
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
                            <!-- <v-img
                width="2rem"
                v-if="item.loading"
                src="@/assets/images/chat/loading.gif"
              ></v-img> -->

                            <v-progress-circular
                                v-if="item.loading"
                                indeterminate
                                size="24"
                                width="2"
                                color="white"
                            />
                        </template>
                    </v-card>
                </div>
            </template>
        </v-virtual-scroll>
        <div class="footer">
            <v-textarea
                style="padding: 0.25rem"
                label="您有什么想知道的，快来问问我"
                rows="5"
                variant="plain"
                v-model="Context.prompt"
                no-resize
                :hide-details="true"
                @keydown.enter.prevent="submitSSE"
                :disabled="isLoadingSSE"
            ></v-textarea>
            <div
                style="
                    margin-left: auto;
                    margin-bottom: 0.25rem;
                    max-width: 350px;
                    display: flex;
                    justify-content: space-around;
                    align-items: center;
                "
            >
                <v-chip
                    :color="Context.isQuery ? 'secondary' : undefined"
                    @click="Context.isQuery = !Context.isQuery"
                    >知识库检索</v-chip
                >
                <v-chip
                    :color="Context.isLaw ? 'secondary' : undefined"
                    @click="Context.isLaw = !Context.isLaw"
                    >法律条文检索</v-chip
                >
                <v-btn
                    color="secondary"
                    :disabled="isLoadingSSE"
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
import { useRuntimeConfig } from "#app";
const { setEvidenceLists } = useEvidenceLists();
const { getChatHistory } = useApis();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
import { fetchEventSource } from "@microsoft/fetch-event-source";
import type { EventSourceMessage } from "@microsoft/fetch-event-source";
import { VueWinBox } from "vue-winbox";
import type { Message, Context, MessageElement } from "./AIchatInterface";
const { encode, decode } = useEncryption();
const route = useRoute();
const queryId = decode(route.query.id as string);
// @ts-ignore
import { marked } from "marked";
const Context = ref<Context>({
    prompt: "",
    isLaw: false,
    isQuery: false,
    caseId: 0,
});

// SSE的证据列表
const doc_title = ref<EvidenceListItem[]>([]);
const isLoadingSSE = ref<boolean>(false);
const commomBase = "/procuration/api/case";
const runtime = useRuntimeConfig();

const _controller = new AbortController();
const url = runtime.public.backEndUrl + `${commomBase}/chat/smartquery`;

//
const listRef = ref();
// 优化后的自动滚动（只在最底部时触发）
const shouldAutoScroll = ref(false);

// 手动触发的滚动函数
const scrollToBottom = () => {
    if (messagesGet.value?.length >= 2) {
        listRef.value?.scrollToIndex(messagesGet.value.length - 1, {
            align: "end",
            behavior: "smooth",
        });
    }
};

const handleScroll = (e: Event) => {
    const el = e.target as HTMLElement;
    const threshold = 100; // 距离底部多少像素算作"底部"
    shouldAutoScroll.value =
        el.scrollTop + el.clientHeight + threshold >= el.scrollHeight;
};

const parseMarkdown = (text: string) => {
    marked.setOptions({
        breaks: true,
    });

    return marked.parse(text || "");
};

//获取历史请求的数据
const getHistory = async (type: number) => {
    try {
        const response = await getChatHistory(queryId, type);
        console.log("history", response.data);
        if (response.data) {
            const _data = response.data;
            _data.forEach((element: MessageElement) => {
                console.log("element", element);
                const message = {
                    text: element.text,
                    type: 1,
                    loading: false,
                };
                if (element.type % 2 === 0) {
                    message.type = 2;
                }
                messagesGet.value.push(message);
            });
            // scrollToBottom();
        } //
    } catch (e) {
        $toast.error("获取历史会话记录失败,请刷新页面重试");
        // showSnackbar({
        //     type: "error",
        //     message: "获取历史会话记录失败,请刷新页面重试",
        // });
    }
};

// 开始sse对话
const submitSSE = () => {
    Context.value.caseId = Number(queryId);
    const _body = {
        caseId: Context.value.caseId,
        // caseId: 123532,
        isQuery: Context.value.isQuery,
        isLaw: Context.value.isLaw,
        prompt: Context.value.prompt,
    };
    // console.log("_body", _body);
    if (Context.value.prompt && Context.value.caseId) {
        messagesGet.value.push({
            text: Context.value.prompt,
            type: 1,
            loading: false,
        });
        messagesGet.value.push({
            text: "",
            type: 2,
            loading: true,
        });
        isLoadingSSE.value = true;
        fetchEventSource(url, {
            method: "POST",
            headers: {
                Authorization: sessionStorage.getItem("token") ?? "",
                accept: "text/event-stream",
                "Content-Type": "application/json", // 必须设置
            },
            openWhenHidden: true,
            signal: _controller.signal,
            body: JSON.stringify(_body),
            onopen: async (response: Response) => {
                if (response.status >= 400) {
                    throw new Error(`Server error:${response.status}`);
                }
                const contentType = response.headers.get("content-type");
                if (!contentType?.includes(`text/event-stream`)) {
                    throw new Error(
                        "Invalid content-type,expected text/event-stream",
                    );
                }
                // scrollToBottom();
            },
            onmessage: (event: EventSourceMessage) => {
                const _data = JSON.parse(event.data);
                // console.log("_data", _data);
                for (let reference of _data.references) {
                    if (reference) {
                        let _stepPage = reference.doc_title.split("-")[0];
                        let newItem = { start_page: Number(_stepPage) };

                        let _exists = doc_title.value.some(
                            (item: EvidenceListItem) =>
                                item.start_page === Number(_stepPage),
                        );
                        if (!_exists) {
                            doc_title.value.push(newItem);
                        }
                    }
                }
                messagesGet.value.slice(-1)[0].text += _data.response;
            },
            onclose: () => {
                _controller.abort();
                setEvidenceLists(doc_title.value);
                isLoadingSSE.value = false;
                messagesGet.value.slice(-1)[0].loading = false;
            },
            onerror: (error) => {
                // showSnackbar({
                //     type: "error",
                //     message: "与服务器连接失败，请稍后重试",
                // });
                $toast.error("与服务器连接失败，请稍后重试");
                messagesGet.value.pop();
                _controller.abort();
                setEvidenceLists(doc_title.value);
                isLoadingSSE.value = false;
                messagesGet.value.slice(-1)[0].loading = false;
                throw new Error("与服务器连接失败", error);
            },
        });
        Context.value.prompt = "";
    }
};

const winboxVisible = ref<boolean>(false);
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
const messagesGet = ref<Message[]>([
    {
        text: "我是小机器人,你好",
        type: 2,
        loading: false,
    },
    {
        text: "你好呀",
        type: 1,
        loading: false,
    },
]);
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

onMounted(() => {
    getHistory(3);
});
</script>
<style lang="scss">
.winbox {
    border-radius: 5px;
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
}
.footer {
    padding: 0.25rem;
    margin: 0.25rem;
    border-radius: 10px 10px 0 0;
    box-shadow: 2px 2px 20px 4px rgba(201, 208, 211, 0.8);
    flex-shrink: 0;
}
</style>
