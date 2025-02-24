<template>
  <div class="visualizationModule-container">
    <v-card width="100%" height="100%">
      <template #title>
        <span class="module-title"> 可视化 </span>
      </template>
      <RelationGraph :options="graphOptions" ref="grahRef"></RelationGraph>
    </v-card>
  </div>
</template>

<script lang="ts" setup>
import type {
  RelationGraphComponent,
  RGJsonData,
  RGLine,
  RGNode,
  RGOptions,
} from "relation-graph-vue3/types/types/relation-graph-models/types";
import { useSnackbar, useApis } from "#imports";
import RelationGraph from "relation-graph-vue3";
import type {
  GraphData,
  RelationLine,
  RelationNode,
  RelationshipData,
  ShowGraphItem,
} from "~/types/visualizationData";
const graphRef = ref<RelationGraphComponent | null>(null);
const { showSnackbar } = useSnackbar();
const { getOcrDataByStep } = useApis();
const route = useRoute();
const caseId = route.query.id;
const showGraphData = ref<ShowGraphItem[]>([]);
const getGraphData = async () => {
  try {
    if (caseId) {
      const response = await getOcrDataByStep(Number(caseId), "4.1");
      const graphData: GraphData[] = response.data.data;
      if (graphData) {
        graphData.forEach((graph: GraphData) => {
          const { nodes, lines } = TransformShowData(graph.relationships);
          let showGraph: ShowGraphItem | null = {
            name: graph.name,
            nodes,
            lines,
          };
          showGraphData.value.push(showGraph);
          showGraph = null;
        });
        showGraph(showGraphData.value[0]);
      }
    }
  } catch (e) {
    showSnackbar({
      message: "获取可视化数据失败",
      type: "error",
    });
    console.error("visualizationModule.vue: getGrapData", e);
  }
};

// 将data处理成 node和line
const TransformShowData = (data: RelationshipData[]) => {
  let nodes: RelationNode[] = [];
  let lines: RelationLine[] = [];
  data.forEach((item) => {
    let entity_a_name = {
      id: item.entity_a_name,
      text: "",
    };
    if (item.entity_a_description) {
      entity_a_name.text = item.entity_a_name + "|" + item.entity_a_description;
    } else {
      entity_a_name.text = item.entity_a_name;
    }

    let entity_b_name = {
      id: item.entity_b_name,
      text: "",
    };
    if (item.entity_b_description) {
      entity_b_name.text = item.entity_b_name + "|" + item.entity_b_description;
    } else {
      entity_b_name.text = item.entity_b_name;
    }

    let relationship_a_b = {
      from: item.entity_a_name,
      to: item.entity_b_name,
      text: item.relationship_overview,
      relationship_detail: item.relationship_detail,
    };
    if (!nodes.find((item) => item.text === entity_a_name.text)) {
      nodes.push(entity_a_name);
    }
    if (!nodes.find((item) => item.text === entity_b_name.text)) {
      nodes.push(entity_b_name);
    }
    lines.push(relationship_a_b);
  });

  return { nodes, lines };
};

const showGraph = (json: ShowGraphItem) => {
  const jsonData: RGJsonData = {
    rootId: json.nodes[0].id,
    nodes: json.nodes,
    lines: json.lines,
  };
  if (graphRef.value) {
    graphRef.value.setJsonData(jsonData, (graphInstance) => {
      console.log("graphInstance", graphInstance);
    });
  }
};

const graphOptions: RGOptions = {
  debug: false,
  defaultJunctionPoint: "border",
  defaultNodeColor: "#519633",
  defaultLineColor: "#c8d300",
  defaultFocusRootNode: false,
  defaultLineTextOffset_y: -3,
  layout: {
    layoutName: "center",
  },
};
onMounted(() => {
  getGraphData();
});
</script>
<style scoped lang="scss">
.visualizationModule-container {
  @include module-container;
  .module-title {
    @include module-title;
  }
}
</style>
