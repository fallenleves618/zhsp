import type {
  Axios,
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from "axios";
export const useApis = () => {
  const { $createAxiosInstance } = useNuxtApp();
  const createAxiosInstance = $createAxiosInstance as (
    name: string
  ) => AxiosInstance;
  const backEndUrl = createAxiosInstance("backEndUrl");
  const uploadByNumUrl = createAxiosInstance("uploadByNumUrl");
  const unifiedLoginUrl = createAxiosInstance("unifiedLoginUrl");
  const commonAlgorithmEndUrl = createAxiosInstance("commonAlgorithmEndUrl");
  const relevanceLegalSearchUrl = createAxiosInstance(
    "relevanceLegalSearchUrl"
  );
  const similarCaseSearchUrl = createAxiosInstance("similarCaseSearchUrl");
  // console.log("runtimePublic", useRuntimeConfig().public);

  const commomBase = "/procuration/api/case";

  // 获取案卷列表
  const getDashboardList = (data: object): Promise<AxiosResponse> => {
    return backEndUrl.get(`${commomBase}`, {
      params: data,
    });
  };
  // 通用上传文件及OCR启动
  const uploadFile = (
    data: object,
    signal: AbortSignal
  ): Promise<AxiosResponse> => {
    return backEndUrl.post(`${commomBase}/ocr-start`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal,
    });
  };

  // 补充上传
  const uploadContinue = (
    data: object,
    signal: AbortSignal
  ): Promise<AxiosResponse> => {
    return backEndUrl.post(`${commomBase}/continue`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      signal,
    });
  };
  // 测试账号登陆
  // const loginByAccount = (data: object): Promise<AxiosResponse> => {
  //   return backEndUrl.post("/auth/login", data, {
  //     headers: {
  //       "Content-Type": "multipart/form-data",
  //     },
  //   });
  // };
  // 统一认证登陆
  const loginByAccount = (data: object): Promise<AxiosResponse> => {
    return unifiedLoginUrl.post("/user/login", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  };

  // 测试用图片验证码
  const getVerificationCode = () => {
    return backEndUrl.get("/account/getVerificationCode");
  };

  // 根据caseId和步骤获取结果
  const getOcrDataByStep = (
    caseId: number,
    step: string
  ): Promise<AxiosResponse> => {
    return backEndUrl.get(`${commomBase}/ocr-result/${caseId}`, {
      params: {
        step,
      },
    });
  };

  // 编辑OCR结果
  const editOcrResult = (
    caseId: string,
    step: string,
    data: object
  ): Promise<AxiosResponse> => {
    return backEndUrl.post(
      `${commomBase}/ocr-result/${caseId}?step=${step}`,
      data
    );
  };

  // 获取进度条
  const getProgress = (case_id: number) => {
    return backEndUrl.get(`${commomBase}/get-progress`, {
      params: {
        case_id,
      },
    });
  };

  // 编辑案卷名称及案号等信息
  const editCaseInfo = (
    caseId: number,
    data: object
  ): Promise<AxiosResponse> => {
    return backEndUrl.put(`${commomBase}/${caseId}/`, data);
  };

  // 删除案卷
  const deleteCase = (caseId: number): Promise<AxiosResponse> => {
    return backEndUrl.delete(`${commomBase}/delete/${caseId}`);
  };

  // 根据部门受案号上传案卷
  const uploadFileByNum = (bmsah: string): Promise<AxiosResponse> => {
    return uploadByNumUrl.post("/upload", {
      bmsah,
    });
  };

  // 获取chat的历史对话记录
  const getChatHistory = (
    caseId: string,
    type: number
  ): Promise<AxiosResponse> => {
    return backEndUrl.get(`${commomBase}/chat-history/${caseId}?type=${type}`);
  };

  // 获取文件名
  const getFileName = (id: string, step: string): Promise<AxiosResponse> => {
    return commonAlgorithmEndUrl.get("/run-all/get-file-name", {
      params: {
        id,
        step,
      },
    });
  };

  // 获取文件
  const getFile = (
    id: string,
    step: string,
    file_key: string,
    file_name: string,
    responseType: AxiosRequestConfig["responseType"]
  ) => {
    return commonAlgorithmEndUrl.get("/run-all/get-file", {
      responseType,
      params: {
        id,
        step,
        file_key,
        file_name,
      },
    });
  };
  // 法律检索
  const searchLaws = (text: string, top_k: number): Promise<AxiosResponse> => {
    return relevanceLegalSearchUrl.post("/text_search", {
      text: text,
      top_k: top_k,
    });
  };
  // 类案检索
  const searchSimilarCases = (text: string): Promise<AxiosResponse> => {
    return similarCaseSearchUrl.post("/case_embedding_search/", {
      text: text,
    });
  };

  return {
    getDashboardList,
    uploadFile,
    uploadContinue,
    loginByAccount,
    getVerificationCode,
    getOcrDataByStep,
    getProgress,
    editOcrResult,
    editCaseInfo,
    deleteCase,
    uploadFileByNum,
    getChatHistory,
    getFileName,
    getFile,
    searchLaws,
    searchSimilarCases,
  };
};
