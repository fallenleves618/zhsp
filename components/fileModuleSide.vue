<template>
  <div class="fileMouduleSide-container">
    <!-- <div class="btn-container">
      <div class="btn-style-out" v-for="item in modulesList">
        <v-btn
          :class="{ 'btn-active': item.active }"
          block
          size="x-large"
          variant="text"
          :prepend-icon="item.icon"
          :active="item.active"
        >
          <template #default>
            <span class="btn-title">{{ item.name }}</span></template
          >
        </v-btn>
      </div>
    </div> -->
    <v-list :items="modulesList" item-title="name" item-value=""> </v-list>
  </div>
</template>
<script setup lang="ts">
type moduleItem = {
  id: number;
  name: string;
  icon: string;
  active: boolean;
};
const modulesList = ref<moduleItem[]>([
  {
    id: 1,
    name: "阅读",
    icon: "mdi-book-open-page-variant-outline",
    active: true,
  },
  {
    id: 2,
    name: "分析",
    icon: "mdi-table-search",
    active: false,
  },
  {
    id: 3,
    name: "可视化",
    icon: "mdi-finance",
    active: false,
  },
  {
    id: 4,
    name: "类案",
    icon: "mdi-file-document-outline",
    active: false,
  },
  {
    id: 5,
    name: "文书",
    icon: "mdi-file-document-multiple-outline",
    active: false,
  },
  {
    id: 6,
    name: "法律检索",
    icon: "mdi-clipboard-search-outline",
    active: false,
  },
  {
    id: 7,
    name: "类案检索",
    icon: "mdi-credit-card-search-outline",
    active: false,
  },
]);
</script>
<style lang="scss" scoped>
.fileMouduleSide-container {
  width: 100%;
  height: 100%;
  @include flex-column-center-start;
  margin-top: 2rem;
  // .btn-container {
  //   @include flex-column-center-start;
  //   gap: 1rem;
  //   width: 80%;
  //   .btn-style-out {
  //     width: 100%;
  //     .btn-style {
  //       .btn-title {
  //         font-family: NotoSansSC;
  //         font-weight: 400;
  //       }
  //     }
  //     .btn-active {
  //       background: linear-gradient(to left top, #8bd5ec, #4298ee);
  //       color: white;
  //     }
  //   }
  // }
}
</style>
