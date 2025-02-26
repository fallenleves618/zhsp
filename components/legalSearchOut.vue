<template>
  <div class="legalSearchOut-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 法律检索 </span>
      </template>
      <v-text-field variant="outlined" :loading="searchLoading" :disabled="searchLoading" class="search-text-field"
                    :hide-details="true" placeholder="搜索内容..." clearable
                    :center-affix="true"
                    outlined dense v-model="inputData" width="80%" append-inner-icon="mdi-magnify"
                    @click:append-inner="search"
                    @keydown.enter="search">
      </v-text-field>
      <v-card class="card-item-container">
        <v-card color="rgb(242, 245, 253)" class="item-card" v-for="(result ,index) in results" :key=index>
          <template #title>
            <div class="card-title">
              • {{ result.legal_name }} 第{{ result.code_article[0] }}条
            </div>
          </template>
          <v-card-text class="card-text">
            {{ result.code_article[2] }}
          </v-card-text>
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
    </v-card>
  </div>
</template>

<script lang="ts" setup>
const results = ref<{
  legal_name: string,
  enactment_date: string,
  code_article: string,
  releavnce: number,
}[]>([]);
const inputData = ref<string>('');
const searchLoading = ref<boolean>(false);
const {showSnackbar} = useSnackbar();

const {searchLaws} = useApis();

const search = async () => {
  searchLoading.value = true;
  try {
    showSnackbar({
      type: "success",
      message: "法律搜索中......"
    });
    const _response = await searchLaws(inputData.value as string, 20);
    if (_response.status !== 200) {
      showSnackbar({
        type: "error",
        message: "法律搜索失败"
      })
      return;
    }
    results.value.push(..._response.data.result);
  } catch (error) {
    console.error('legalSearchOut.vue: searchLaws', error);
    showSnackbar({
      type: "error",
      message: "法律搜索失败"
    })
  }
  searchLoading.value = false;
}
</script>
<style scoped lang="scss">
.legalSearchOut-container {
  @include module-container;

  .module-title {
    @include module-title;
  }
}

.search-text-field {
  margin-top: 20px;
  justify-self: center;
}

.card-item-container {
  //margin-top: 20px;
  //padding: 0 20px;
  //overflow-y: auto;
  //height: calc(85% - 40px);
  //align-items: flex-start;

  margin-top: 1rem;
  //height: calc(85% - 40px);
  height: 84%;
  padding: 0 1.5rem;
  overflow-y: auto;
  align-items: flex-start;

  .item-card {
    margin-top: 2.5%;

    .card-title {
      font-size: 1.25rem;
    }

    //.card-item {
    //  font-size: 1.1rem;
    //  font-weight: 400;
    //}
    //
    .card-text {
      font-size: 1rem;
      white-space: pre-line;
      letter-spacing: 0.05rem;
      word-wrap: break-word; /* 允许长单词换行 */
    }
  }

  //.items {
  //  padding: $font-container-padding;
  //  text-wrap: wrap;
  //  background-color: rgb(242, 245, 253);
  //  border-radius: $border-radius;
  //  cursor: pointer;
  //  margin-bottom: 10px;
  //
  //  .title {
  //    font-size: 1.2rem;
  //    font-weight: 600;
  //  }
  //}
}
</style>
