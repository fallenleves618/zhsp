export type OcrDataItem = {
  dossier_name: string;
  起始页: number;
  结束页: number;
  pdf_name: string;
  content: ContentType[];
  page: string;
};
export type ContentType = {
  起始页: number;
  结束页: number;
  original_page: string;
  卷号页码: string;
  ocr_content: string;
  ocr_content_plaintext: string;
  名称: string;
  page: string;
  dir_name: string;
  type: string;
  summary: string;
  isChanged?: boolean;
};
