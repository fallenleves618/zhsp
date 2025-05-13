<template>
    <div class="legalSearchOut-container">
        <v-card width="100%" height="100%">
            <template #title>
                <v-icon>mdi-book-search-outline</v-icon>
                <span class="module-title"> 类案检索 </span>
            </template>
            <div class="back-out">
                <v-text-field
                    :loading="searchLoading"
                    :disabled="searchLoading"
                    variant="outlined"
                    class="search-text-field"
                    hide-details
                    placeholder="搜索内容..."
                    clearable
                    :center-affix="true"
                    outlined
                    dense
                    v-model="inputData"
                    width="80%"
                    append-inner-icon="mdi-magnify"
                    @click:append-inner="search"
                    @keydown.enter="search"
                >
                </v-text-field>
                <v-card variant="flat" class="card-item-container">
                    <v-card
                        max-width="95%"
                        class="item-card"
                        color="rgb(242, 245, 253)"
                        v-for="(result, index) in results"
                        :key="index"
                    >
                        <template #title>
                            <span class="card-title">• {{ result.title }}</span>
                        </template>
                        <v-card-item class="card-item">
                            <v-row dense>
                                <v-col> 法院：{{ result.court }} </v-col>
                                <v-col> 时间：{{ result.time }} </v-col>
                            </v-row>
                            <v-row dense>
                                <v-col> 案号：{{ result.case_id }} </v-col>
                            </v-row>
                        </v-card-item>
                        <v-card-text class="card-text">
                            {{ result.content }}
                        </v-card-text>
                    </v-card>
                </v-card>
            </div>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
const results = ref<
    {
        abstract: string;
        case_id: string;
        content: string;
        court: string;
        similar: number;
        time: string;
        title: string;
        type: string[];
    }[]
>([]);
const inputData = ref<string>("");

// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();

const { searchSimilarCases } = useApis();

const searchLoading = ref<boolean>(false);
const search = async () => {
    try {
        searchLoading.value = true;
        // showSnackbar({
        //     type: "success",
        //     message: "类案搜索中......",
        // });
        $toast.success("类案搜索中......", {
            autoClose: 2000,
        });
        const _response = await searchSimilarCases(inputData.value as string);
        if (_response.status !== 200) {
            // showSnackbar({
            //     type: "error",
            //     message: "类案查询失败，请重试",
            // });
            $toast.error("类案查询失败，请重试", {
                autoClose: 2000,
            });
        }
        results.value = [];
        results.value.push(..._response.data.Rough_relevance_cases);
        // console.log(results.value);
    } catch (error) {
        console.error("similarCaseSearch.vue: searchSimilarCases", error);
        // showSnackbar({
        //     type: "error",
        //     message: "类案查询失败，请重试",
        // });
        $toast.error("类案查询失败，请重试", {
            autoClose: 2000,
        });
    }
    searchLoading.value = false;
};
</script>
<style scoped lang="scss">
.legalSearchOut-container {
    @include module-container;

    .module-title {
        @include module-title;
    }
}

.back-out {
    width: 95%;
    height: 92%;
    background-color: rgb(242, 245, 253);
    margin: auto;
    padding: 1%;
    .search-text-field {
        background-color: white;
        justify-self: center;
    }

    .card-item-container {
        padding: 1%;
        height: 92%;
        background-color: white;
        margin-top: 0.5rem;
        overflow-y: auto;
        align-items: flex-start;

        .item-card {
            margin: 2% auto;

            .card-title {
                font-size: 1rem;
            }

            .card-item {
                font-size: 0.9rem;
                font-weight: 400;
            }

            .card-text {
                font-size: 1rem;
                white-space: pre-line;
                letter-spacing: 0.05rem;
                word-wrap: break-word; /* 允许长单词换行 */
            }
        }
    }
}
</style>
