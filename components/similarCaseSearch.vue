<template>
  <div class="legalSearchOut-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 类案检索 </span>
      </template>
      <v-text-field class="search-text-field" :hide-details="true" placeholder="搜索内容..." clearable :center-affix="true"
        outlined dense v-model="inputData" width="80%" append-inner-icon="mdi-magnify" @click:append-inner="search"
        @keydown.enter="search">
      </v-text-field>
      <v-card class="card-item-container">
        <div class="items" v-for="result in results">
          <div class="title">
            • {{ result.title }}
          </div>
          <v-row dense>
            <v-col>
              <div class="court">
                法院：{{ result.court }}
              </div>
            </v-col>
            <v-col>
              <div class="time">
                时间：{{ result.time }}
              </div>
            </v-col>
          </v-row>
          <v-row dense>
            <v-col>
              <div class="case_id">
                案号：{{ result.case_id }}
              </div>
            </v-col>
          </v-row>
          <v-row dense>
            <v-col>
              <div class="content">
                {{ result.content }}
              </div>
            </v-col>
          </v-row>
        </div>
      </v-card>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
const results = ref<{
  abstract: string,
  case_id: string,
  content: string,
  court: string,
  similar: number,
  time: string,
  title: string,
  type: string[]
}[]>([]);
const inputData = ref<string>('');

const { showSnackbar } = useSnackbar();

const { searchSimilarCases } = useApis();

const search = async () => {
  try {
    showSnackbar({
      type: "success",
      message: "搜索中......"
    });
    const _response = await searchSimilarCases(inputData.value as string);
    if (_response.status !== 200) {
      showSnackbar({
        type: "error",
        message: "查询失败，请重试"
      })
    }
    results.value.push(..._response.data.Rough_relevance_cases);
    console.log(results.value);
  } catch (error) {

  }

}
</script>
<style scoped lang="scss">
$font-container-padding: 5px; // 有字体在内的容器，padding设置
$border-radius: 10px; // 所有的border-radius，除非非常特殊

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
  margin-top: 20px;
  padding: 0 20px;
  overflow-y: auto;
  height: calc(85% - 40px);
  align-items: flex-start;

  .items {
    padding: $font-container-padding;
    text-wrap: wrap;
    background-color: rgb(242, 245, 253);
    border-radius: $border-radius;
    cursor: pointer;
    margin-bottom: 10px;

    .title {
      font-size: 1.2rem;
      font-weight: 600;
    }

    .content{
      font-size: 1rem;
      font-weight: 600;
    }
  }
}
</style>