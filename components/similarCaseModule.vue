<template>
    <div class="similarCaseModule-container">
        <v-card
            class="card-container"
            width="100%"
            height="49.5%"
            ref="similarContainer"
            v-if="!isDetail"
        >
            <template #title>
                <v-icon>mdi-scale-balance</v-icon>
                <span class="module-title" ref="similarTitle"> 相关法律 </span>
            </template>
            <div class="virtual">
                <div class="virtual-in">
                    <v-virtual-scroll class="virtual-scroll" :items="laws">
                        <template v-slot:default="{ item }">
                            <v-card
                                width="95%"
                                class="items"
                                @click="showDetails(item)"
                            >
                                <v-card-text class="card-text">
                                    • {{ item.code_article }}
                                </v-card-text>
                            </v-card>
                        </template>
                    </v-virtual-scroll>
                </div>
            </div>
        </v-card>
        <v-card
            class="card-container"
            width="100%"
            height="49.5%"
            v-if="!isDetail"
        >
            <template #title>
                <v-icon>mdi-file-document-outline</v-icon>
                <span class="module-title"> 类案推送 </span>
            </template>
            <div class="virtual">
                <div class="virtual-in">
                    <v-virtual-scroll
                        class="virtual-scroll"
                        :items="cases"
                        :item-height="300"
                    >
                        <template v-slot:default="{ item }">
                            <v-card class="items" @click="showDetails(item)">
                                <v-card-text class="card-text">
                                    • {{ item.abstract }}
                                </v-card-text>
                            </v-card>
                        </template>
                    </v-virtual-scroll>
                </div>
            </div>
        </v-card>
        <v-card class="details-card" width="100%" height="100%" v-else>
            <div
                class="details-law"
                v-if="'code_article' in details! && 'full_content' in details"
            >
                <div class="code-article">
                    <v-icon
                        size="25"
                        icon="md:arrow-left"
                        @click="isDetail = !isDetail"
                        >mdi-arrow-left</v-icon
                    >
                    {{ details.code_article }}
                </div>
                <div class="full-content">
                    {{ details.full_content }}
                </div>
            </div>
            <div class="details-case" v-else>
                <v-icon
                    size="25"
                    icon="md:arrow-left"
                    @click="isDetail = !isDetail"
                    >mdi-arrow-left</v-icon
                >
                <div class="case-outline">
                    <div class="title">
                        {{ details!.title }}
                    </div>
                    <div class="message">
                        <div class="top">
                            <span class="types">
                                关键字：
                                <span
                                    class="type"
                                    v-for="item in details!.type"
                                >
                                    {{ item }}
                                </span>
                            </span>
                            <span class="case_id">
                                案号：{{ details!.case_id }}
                            </span>
                        </div>
                        <div class="bottom">
                            <span class="time">
                                裁决时间：{{ details!.time }}
                            </span>
                            <span class="court">
                                法院：{{ details!.court }}
                            </span>
                        </div>
                    </div>
                    <v-divider class="divider"></v-divider>
                    <div class="content">
                        {{ details!.content }}
                    </div>
                </div>
            </div>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
import type { laws, cases } from "~/types/similarData";
import { useEncryption } from "~/utils/encryption";
const { decode, encode } = useEncryption();
const route = useRoute();
const router = useRouter();
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();

const laws = ref<laws[]>([]);
const cases = ref<cases[]>([]);

const details = ref<laws | cases>();
const isDetail = ref<Boolean>(false);
const { getOcrDataByStep } = useApis();

const showDetails = (item: laws | cases) => {
    isDetail.value = true;
    details.value = item;
};

const getLaws = async (id: number) => {
    try {
        const _response = await getOcrDataByStep(id, "6.2");
        if (_response.data) {
            const _result = _response.data;
            if (_result.status_code !== 200) {
                // showSnackbar({
                //     type: "error",
                //     message: "相关法律加载失败",
                // });
                $toast.error("相关法律加载失败");
                return;
            }
            laws.value = _result.data;
        }
    } catch (error) {
        // showSnackbar({
        //     type: "error",
        //     message: "相关法律加载失败",
        // });
        $toast.error("相关法律加载失败");
    }
};

const getCases = async (id: number) => {
    try {
        const _response = await getOcrDataByStep(id, "6.3");
        if (_response.data) {
            const _result = _response.data;
            if (_result.status_code !== 200) {
                // showSnackbar({
                //     type: "error",
                //     message: "类案推送加载失败",
                // });
                $toast.error("类案推送加载失败");
                return;
            }
            cases.value = _result.data;
        }
    } catch (error) {
        // showSnackbar({
        //     type: "error",
        //     message: "类案推送加载失败",
        // });
        $toast.error("类案推送加载失败");
    }
};
const queryId = decode(route.query.id as string);
onMounted(() => {
    getLaws(Number(queryId));
    getCases(Number(queryId));
});
</script>
<style scoped lang="scss">
$font-container-padding: 5px; // 有字体在内的容器，padding设置
$border-radius: 10px; // 所有的border-radius，除非非常特殊

.similarCaseModule-container {
    @include module-container;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .card-container {
        display: flex;
        flex-direction: column;

        .module-title {
            @include module-title;
        }
    }

    .virtual {
        border-radius: 0.5rem;
        width: 95%;
        margin: 1rem auto;
        display: flex;
        font-size: 1rem;
        flex-grow: 1;
        overflow-y: auto;
        padding: 10px;
        background-color: rgb(242, 245, 253);
        .virtual-in {
            width: 98%;
            padding: 1rem 0;
            overflow: auto;
            background-color: white;
            .virtual-scroll {
                flex-grow: 1;
            }
        }

        :deep(.v-virtual-scroll__container) {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            // margin-right: 10px;

            .items {
                width: 95%;
                margin: auto;
                // padding: $font-container-padding;
                text-wrap: wrap;
                background-color: rgb(242, 245, 253);
                border-radius: $border-radius;
                cursor: pointer;

                .card-text {
                    font-size: 1rem;
                    white-space: pre-line;
                    letter-spacing: 0.05rem;
                    word-wrap: break-word; /* 允许长单词换行 */
                }
            }
        }
    }

    .details-card {
        border-radius: $border-radius;

        .details-law {
            background-color: rgb(73, 157, 239);
            border-radius: $border-radius;
            color: white;
            padding: 25px;
            height: 100%;

            display: flex;
            flex-direction: column;
            gap: 10px;

            .full-content {
                background-color: white;
                color: black;

                padding: $font-container-padding;
                border-radius: $border-radius;
            }
        }

        .details-case {
            padding: 25px;
            display: flex;
            flex-direction: column;
            height: 100%;
            overflow: auto;

            .title {
                align-self: center;
                margin: 30px 0;
                font-size: 1.5rem;
                font-weight: 800;
            }

            .top {
                margin-bottom: 20px;
                font-weight: 500;

                .types {
                    width: 50%;
                    display: inline-flex;
                    gap: 5px;
                    flex-wrap: wrap;
                }

                .case_id {
                    width: 50%;
                    display: inline-flex;
                    flex-wrap: wrap;
                }
            }

            .bottom {
                display: flex;
                font-weight: 500;

                .time {
                    width: 50%;
                }
            }

            .divider {
                margin: 30px 0;
            }
        }
    }
}
</style>
