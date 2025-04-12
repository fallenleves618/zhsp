export interface dataGet {
  status_code: number;
  message: string;
  data: fileData[];
}

export interface formatedData {
  file_name: string;
  case_name: string;
  case_number: string;
  report_date: string;
  body: formatedFileBody[];
}

export interface fileData {
  file_name: string;
  case_name: string;
  case_number: string;
  report_date: string;
  body: fileBody[];
}

export interface formatedFileBody {
  subtitle: string;
  content: string;
  newContent: string;
  showInput: boolean;
  isLoading: boolean;
  edit_opinion: string;
}

export interface fileBody {
  subtitle: string;
  content: string;
}
