export interface TableHeader {
  title: string;
  key: string;
  align?: "start" | "center" | "end"; // 确保 align 只能是这三个值
  sortable?: boolean;
  width?: string;
}

export interface GraphDataType {
  title: string;
  content: string;
}
