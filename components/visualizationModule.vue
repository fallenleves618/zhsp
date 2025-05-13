<template>
    <div class="visualizationModule-container">
        <v-card width="100%" height="100%">
            <v-card-title>
                <v-icon>mdi-finance</v-icon>
                <span class="module-title"> 可视化 </span>
            </v-card-title>
            <div class="visual-out">
                <div class="visual-in">
                    <div class="card-tab-out">
                        <v-tabs v-model="tabTitle" class="card-tab-in">
                            <v-tab
                                class="tab-style"
                                base-color="secondary"
                                v-for="title in showGraphData"
                                :key="title.name"
                                :value="title.name"
                                @click="showGraph(title)"
                                >{{ title.name }}
                            </v-tab>
                        </v-tabs>
                    </div>
                    <div class="graph-out">
                        <div class="graphContainer">
                            <RelationGraph
                                :options="graphOptions"
                                ref="graphRef"
                            >
                                <template #node="{ node }: { node: RGNode }">
                                    <div class="node-style">
                                        <v-tooltip
                                            width="10%"
                                            activator="parent"
                                            location="start"
                                            >{{ node.text?.split("|")[1] }}
                                        </v-tooltip>
                                        {{ node.text?.split("|")[0] }}
                                    </div>
                                </template>
                            </RelationGraph>
                        </div>
                    </div>
                </div>
            </div>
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
import { useEncryption } from "~/utils/encryption";
const { decode, encode } = useEncryption();

const graphRef = ref<RelationGraphComponent | null>(null);
// const { showSnackbar } = useSnackbar();
const { $toast } = useNuxtApp();
const { getOcrDataByStep } = useApis();
const route = useRoute();
const caseId = decode(route.query.id as string);
// const caseId = route.query.caseId as string;
const showGraphData = ref<ShowGraphItem[]>([]);
const tabTitle = ref<string>("");
const graphOptions: RGOptions = {
    debug: false,
    defaultJunctionPoint: "border",
    defaultNodeColor: "#4298EE",
    defaultLineColor: "#8BD5EC",
    moveToCenterWhenRefresh: true,
    defaultNodeShape: 1,
    layout: {
        layoutName: "center",
    },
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
            entity_a_name.text =
                item.entity_a_name + "|" + item.entity_a_description;
        } else {
            entity_a_name.text = item.entity_a_name;
        }

        let entity_b_name = {
            id: item.entity_b_name,
            text: "",
        };
        if (item.entity_b_description) {
            entity_b_name.text =
                item.entity_b_name + "|" + item.entity_b_description;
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
const getGraphData = async () => {
    try {
        if (caseId) {
            const response = await getOcrDataByStep(Number(caseId), "4.1");
            const graphData: GraphData[] = response.data.data;
            // console.log("graphData", graphData);
            if (graphData) {
                graphData.forEach((graph: GraphData) => {
                    const { nodes, lines } = TransformShowData(
                        graph.relationships,
                    );
                    let showGraphitem: ShowGraphItem | null = {
                        name: graph.name,
                        nodes,
                        lines,
                    };
                    showGraphData.value.push(showGraphitem);
                    showGraphitem = null;
                });
                if (showGraphData.value.length > 0 && graphRef.value) {
                    tabTitle.value = showGraphData.value[0].name;
                    setTimeout(() => {
                        showGraph(showGraphData.value[0]);
                    }, 200);
                }
            }
        }
    } catch (e) {
        // showSnackbar({
        //     message: "获取可视化数据失败",
        //     type: "error",
        // });
        $toast.error("获取可视化数据失败");
        console.error("visualizationModule.vue: getGraphData", e);
    }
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

    .visual-out {
        width: 95%;
        height: 92%;
        margin: auto;
        background-color: rgb(242, 245, 253);

        .visual-in {
            width: 95%;
            height: 96%;
            margin: auto;
            background-color: white;

            .card-tab-out {
                background-color: rgb(242, 245, 253);
                height: 10%;
                padding: 2% 0;

                .card-tab-in {
                    background-color: white;
                }
            }

            .graph-out {
                width: 100%;
                height: 92%;
                background-color: rgb(242, 245, 253);

                .graphContainer {
                    width: 100%;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    flex-grow: 1;

                    .node-style {
                        padding: 0.25rem;
                    }
                }
            }
        }
    }

    .tab-style {
        margin-left: 0.5rem;
    }
}
</style>
