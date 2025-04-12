<template>
  <div ref="AIgraphContainer" class="AIgraph-container">
    <v-card width="100%">
      <v-app-bar absolute height="4%" elevation="1">
        <template #prepend>
          <v-app-bar-nav-icon
            @click="menuIsShow = !menuIsShow"
          ></v-app-bar-nav-icon>
          <span>AI制表</span>
        </template>

        <v-dialog width="50%">
          <template #activator="{ props: activatorProps }">
            <v-btn icon v-bind="activatorProps">
              <v-icon>mdi-plus</v-icon>
            </v-btn>
          </template>

          <template #default="{ isActive }">
            <v-card
              :loading="graphMakerLoading"
              title="新建表格"
              prepend-icon="mdi-update"
            >
              <v-card-text>
                <v-row>
                  <v-col>
                    <v-card-subtitle>
                      表格名称也会被纳入智能制表的范围内，准确命名可以提高制表效率
                    </v-card-subtitle>
                  </v-col>
                  <v-col cols="12">
                    <v-text-field
                      color="secondary"
                      :loading="graphMakerLoading"
                      :disabled="graphMakerLoading"
                      v-model="newGraphId"
                      width="80%"
                      hide-details
                      prepend-icon="mdi-rename"
                      label="表格名称"
                      required
                      variant="outlined"
                    ></v-text-field>
                    <v-checkbox
                      v-model="overrideFormat"
                      label="覆盖同名表格"
                      color="secondary"
                    ></v-checkbox>
                  </v-col>
                  <v-col>
                    <v-card-subtitle>
                      可以选择默认的表头，或输入表头名称后，按回车添加一个自定义表头
                    </v-card-subtitle>
                  </v-col>
                  <v-col cols="12">
                    <v-combobox
                      color="secondary"
                      :loading="graphMakerLoading"
                      :disabled="graphMakerLoading"
                      width="80%"
                      prepend-icon="mdi-table-column-plus-after"
                      variant="outlined"
                      v-model="formatList"
                      :items="defaultOptions"
                      multiple
                      chips
                      clearable
                      label="表头名称"
                      placeholder="按回车添加"
                      solo
                    ></v-combobox>
                  </v-col>
                </v-row>
              </v-card-text>
              <v-card-actions>
                <v-btn
                  @click="AddAIGraph"
                  :loading="graphMakerLoading"
                  width="15%"
                  size="large"
                  variant="elevated"
                  style="
                    background: linear-gradient(to left top, #8bd5ec, #4298ee);
                    color: white;
                  "
                  >开始制表</v-btn
                >
                <v-btn
                  :loading="graphMakerLoading"
                  width="15%"
                  size="large"
                  variant="outlined"
                  @click="isActive.value = false"
                  >取消</v-btn
                >
              </v-card-actions>
            </v-card>
          </template>
        </v-dialog>
      </v-app-bar>
      <v-navigation-drawer
        style="top: 5%"
        temporary
        :width="menuWidth"
        absolute
        v-model:model-value="menuIsShow"
      >
        <v-list
          activatable
          active-class="btn-active"
          v-model:activated="defaultActived"
        >
          <v-list-item
            v-for="(index, item) in listItems"
            :key="item"
            @click="getAIGraphById(item)"
          >
            <template #title> {{ item }} </template>
          </v-list-item>
        </v-list>
      </v-navigation-drawer>
      <v-card-item style="margin-top: 5%">
        <!-- <v-data-table></v-data-table> -->
        <div
          style="height: auto; overflow-wrap: break-word"
          v-html="parseMarkdown(markdownGraph)"
        ></div>
      </v-card-item>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import type { TableHeader } from "./AIgraphInterface";
import { marked } from "marked";
const { showSnackbar } = useSnackbar();
const { aiGraphMaker, aigraphList, aigraphResult } = useApis();
const { decode } = useEncryption();
const route = useRoute();
const caseId = decode(route.query.id as string);
const headers: TableHeader[] = [
  {
    title: "表格名称",
    key: "",
  },
];

const AIgraphContainer = ref<HTMLDivElement | null>(null);
const menuWidth = ref<number>(700);
const menuIsShow = ref<boolean>(false);
const listItems = ref<object>({});

const markdownGraph = ref<string>("");
const defaultOptions = ["嫌疑人", "日期", "编号", "关系", "类型"];
const getAIGraphLists = async () => {
  try {
    const response = await aigraphList(caseId);
    if (response.data) {
      listItems.value = response.data;
      console.log("aiGraphLists", response.data);
      console.log("listItems", listItems.value);
    } else {
      showSnackbar({
        message: response.data.message,
        type: "error",
      });
    }
  } catch (e) {
    showSnackbar({ message: "AI表格生成出错", type: "error" });
    console.error("AIgraph.vue: aigraphList: ", e);
  }
};

const defaultActived = ref<string>("");
const getAIGraphById = async (id: string) => {
  try {
    defaultActived.value = id;
    const response = await aigraphResult(caseId, id);
    if (response.data.status_code === 200) {
      console.log("AIGraph", response.data.data.markdown);
      markdownGraph.value = response.data.data.markdown;
    }
  } catch (e) {
    console.error("AIgraph.vue: aigraphResult", e);
  }
};
const parseMarkdown = (text: string) => {
  marked.setOptions({
    breaks: true,
  });

  return marked.parse(text || "");
};
const formatList = ref<string[]>([]);
const newGraphId = ref<string>("");
const overrideFormat = ref<boolean>(false);
const graphMakerLoading = ref<boolean>(false);
const AddAIGraph = async () => {
  console.log("formatList", formatList.value);
  if (formatList.value.length > 0 && newGraphId.value) {
    try {
      graphMakerLoading.value = true;
      const response = await aiGraphMaker(
        caseId,
        overrideFormat.value,
        formatList.value,
        newGraphId.value
      );
      console.log("aiGraphMaker", response.data);
      markdownGraph.value = response.data.data.markdown;
      await getAIGraphLists();
      defaultActived.value = newGraphId.value;
    } catch (e) {
      console.error("AIgraph.vue: ", e);
    }
    graphMakerLoading.value = false;
  }
};

onMounted(() => {
  getAIGraphLists();

  watch(
    () => AIgraphContainer.value?.clientWidth,
    (newVal) => {
      console.log("newVal", newVal);
      if (newVal && newVal > 0) {
        menuWidth.value = newVal * 0.5;
      }
    }
  );
});
</script>

<style lang="scss" scoped>
.AIgraph-container {
  display: flex;
  justify-content: space-around;
  width: 98.5%;
  .module-title {
    @include module-title;
  }
  .btn-active {
    background: linear-gradient(to left top, #8bd5ec, #4298ee);
    color: white;
  }
}
</style>
