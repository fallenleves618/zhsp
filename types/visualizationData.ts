export interface GraphData {
  name: string;
  relationships: RelationshipData[];
}

export interface RelationshipData {
  entity_a_name: string;
  entity_a_description?: string;
  entity_b_name: string;
  entity_b_description?: string;
  relationship_overview: string;
  relationship_detail: string;
}
export interface RelationNode {
  id: string;
  text: string;
}

export interface RelationLine {
  from: string;
  to: string;
  text: string;
  relationship_detail: string;
}

export interface ShowGraphItem {
  name: string;
  nodes: RelationNode[];
  lines: RelationLine[];
}
