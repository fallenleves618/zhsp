export interface DataGet {
  status_code: number;
  message: string;
  data: FileData[];
}

export interface FormatedData {
  file_name: string;
  case_name: string;
  case_number: string;
  report_date: string;
  body: FormatedFileBody[];
}

export interface FileData {
  file_name: string;
  case_name: string;
  case_number: string;
  report_date: string;
  body: FileBody[];
}

export interface FormatedFileBody {
  subtitle: string;
  content: string;
  newContent: string;
  showInput: boolean;
  isLoading: boolean;
  edit_opinion: string;
}

export interface FileBody {
  subtitle: string;
  content: string;
}
