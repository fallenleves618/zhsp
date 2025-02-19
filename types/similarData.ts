export type laws = {
  code_article: string;
  code_id: number;
  full_content: string;
  legal_name: string;
};

export type cases = {
  abstract: string;
  case_id: string;
  content: string;
  court: string;
  similar: number;
  time: string;
  title: string;
  type: string[];
};