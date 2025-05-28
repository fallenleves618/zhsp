export interface ChatContext {
  prompt: string;
  messages: Message[];
  eventSoure: null;
  historyRecord: Message[];
}

export interface Message {
  // type: 1机器人   2用户
  text: string;
  type: number;
  loading?: boolean;
}

export interface Context {
  // 案卷id
  caseId: number;

  // 知识库检索用的查询语句
  ragQuery?: string;

  // 法律条文检索用的查询语句
  lawQuery?: string;

  // 用知识库检索
  isQuery: boolean;

  // 是否启用法律条文检索
  isLaw: boolean;

  //提问内容
  prompt: string;
}

export interface MessageElement {
  id: number;
  text: string;
  type: number;
  createdAt: string;
  caseId: number;
  references: [];
}
