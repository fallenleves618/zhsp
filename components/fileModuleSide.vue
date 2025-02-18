<template>
  <div class="fileMouduleSide-container">
    <div class="btn-container">
      <v-btn-group
        class="btn-style-out"
        variant="text"
        v-for="(item, index) in modulesList"
      >
        <v-btn
          block
          size="x-large"
          :prepend-icon="item.icon"
          :class="activeBtn === index ? 'btn-active' : ''"
          @click="selectModule(index)"
        >
          <template #default>
            <span class="btn-title">{{ item.name }}</span></template
          >
        </v-btn>
      </v-btn-group>
    </div>
  </div>
</template>
<script setup lang="ts">
type moduleItem = {
  id: number;
  name: string;
  icon: string;
};
const activeBtn = ref<number>(0);
const modulesList = ref<moduleItem[]>([
  {
    id: 1,
    name: "阅读",
    icon: "mdi-book-open-page-variant-outline",
  },
  {
    id: 2,
    name: "分析",
    icon: "mdi-table-search",
  },
  {
    id: 3,
    name: "可视化",
    icon: "mdi-finance",
  },
  {
    id: 4,
    name: "类案",
    icon: "mdi-file-document-outline",
  },
  {
    id: 5,
    name: "文书",
    icon: "mdi-file-document-multiple-outline",
  },
  {
    id: 6,
    name: "法律检索",
    icon: "mdi-clipboard-search-outline",
  },
  {
    id: 7,
    name: "类案检索",
    icon: "mdi-credit-card-search-outline",
  },
]);

const { getShowModuleIndex } = useModuleShow();
const selectModule = (index: number) => {
  // 使动画丝滑
  setTimeout(() => {
    activeBtn.value = index;
    getShowModuleIndex(index);
  }, 100);
};
</script>
<style lang="scss" scoped>
.fileMouduleSide-container {
  width: 100%;
  height: 100%;
  @include flex-column-center-start;
  margin-top: 2rem;
  .btn-container {
    @include flex-column-center-start;
    gap: 1rem;
    width: 80%;
    .btn-style-out {
      width: 100%;
      .btn-title {
        @include module-title;
      }
      .btn-active {
        background: linear-gradient(to left top, #8bd5ec, #4298ee);
        color: white;
      }
    }
  }
}
</style>
