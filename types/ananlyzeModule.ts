export interface CardContentItem {
  卡片名称: string;
  卡片内容: string | ContentListItem[];
}

export interface SentencingStepItem {
  步骤名称: string;
  步骤内容: CardContentItem[];
}

export interface AnalyzeSentencingItem {
  嫌疑人姓名: string;
  量刑步骤: SentencingStepItem[];
}

export interface LawType {
  legal_name: string;
  code_article: string;
  code_id: number;
  full_content: string;
}

export interface DataSentencing {
  法律规定: LawType[];
  量刑分析: AnalyzeSentencingItem[];
}

export interface ContentListItem {
  full_content: string;
}
