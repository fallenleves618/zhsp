<template>
    <div class="legalSearchOut-container">
        <v-card width="100%" height="100%">
            <template #title>
                <v-icon>mdi-card-search-outline</v-icon>
                <span class="module-title"> 法律检索 </span>
            </template>
            <div class="back-out">
                <v-text-field
                    hide-details
                    variant="outlined"
                    :loading="searchLoading"
                    :disabled="searchLoading"
                    class="search-text-field"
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
                        color="rgb(242, 245, 253)"
                        class="item-card"
                        v-for="(result, index) in results"
                        :key="index"
                    >
                        <template #title>
                            <span class="card-title">
                                • {{ result.legal_name }} 第{{
                                    result.code_article[0]
                                }}条
                            </span>
                        </template>
                        <template #text>
                            <span class="card-text">
                                {{ result.code_article[2] }}
                            </span>
                        </template>
                    </v-card>
                    <!--        <div class="items" v-for="result in results">-->
                    <!--          <div class="title">-->
                    <!--            • {{ result.legal_name }} 第{{ result.code_article[0] }}条-->
                    <!--          </div>-->
                    <!--          <div class="codearticle">-->
                    <!--            {{ result.code_article[2] }}-->
                    <!--          </div>-->
                    <!--        </div>-->
                </v-card>
            </div>
        </v-card>
    </div>
</template>

<script lang="ts" setup>
const results = ref<
    {
        legal_name: string;
        enactment_date: string;
        code_article: string;
        releavnce: number;
    }[]
>([]);
const inputData = ref<string>("");
const searchLoading = ref<boolean>(false);
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();

const { searchLaws } = useApis();

const search = async () => {
    searchLoading.value = true;
    try {
        // showSnackbar({
        //     type: "success",
        //     message: "法律搜索中......",
        // });
        $toast.success("法律搜索中......", {
            autoClose: 2000,
        });
        const _response = await searchLaws(inputData.value as string, 20);
        if (_response.status !== 200) {
            // showSnackbar({
            //     type: "error",
            //     message: "法律搜索失败",
            // });
            $toast.error("法律搜索失败");
            return;
        }
        results.value = [];
        results.value.push(..._response.data.result);
    } catch (error) {
        console.error("legalSearchOut.vue: searchLaws", error);
        // showSnackbar({
        //     type: "error",
        //     message: "法律搜索失败",
        // });
        $toast.error("法律搜索失败");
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
                margin: 1% auto;
                .card-title {
                    font-size: 1rem;
                }

                .card-text {
                    font-size: 0.9rem;
                    white-space: pre-line;
                    letter-spacing: 0.05rem;
                    word-wrap: break-word; /* 允许长单词换行 */
                }
            }
        }
    }
}
</style>
