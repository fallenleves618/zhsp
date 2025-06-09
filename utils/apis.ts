import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import type { DataGet } from "~/components/instrumentModule/instrumentModuleInterface";
import type { LoginAYParams } from "~/utils/apisTypes";
export const useApis = () => {
  const { $createAxiosInstance } = useNuxtApp();
  const createAxiosInstance = $createAxiosInstance as (
    name: string,
  ) => AxiosInstance;
  const backEndUrl = createAxiosInstance("backEndUrl");
  const uploadByNumUrl = createAxiosInstance("uploadByNumUrl");
  const unifiedLoginUrl = createAxiosInstance("unifiedLoginUrl");
  const commonAlgorithmEndUrl = createAxiosInstance("commonAlgorithmEndUrl");
  const commonAlgorithmEndTestUrl = createAxiosInstance(
    "commonAlgorithmEndTestUrl",
  );
  const relevanceLegalSearchUrl = createAxiosInstance(
    "relevanceLegalSearchUrl",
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
    signal: AbortSignal,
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
    signal: AbortSignal,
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

  // 安阳登录
  const loginAY = (data: LoginAYParams): Promise<AxiosResponse> => {
    return unifiedLoginUrl.post("/account/userLogin", data);
  };

  // 测试用图片验证码
  const getVerificationCode = () => {
    return backEndUrl.get("/account/getVerificationCode");
  };

  // 根据caseId和步骤获取结果
  const getOcrDataByStep = (
    caseId: number,
    step: string,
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
    data: DataGet,
  ): Promise<AxiosResponse> => {
    return backEndUrl.post(
      `${commomBase}/ocr-result/${caseId}?step=${step}`,
      data,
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
    data: object,
  ): Promise<AxiosResponse> => {
    return backEndUrl.put(`${commomBase}/${caseId}/`, data);
  };

  // 删除案卷
  const deleteCase = (caseId: number): Promise<AxiosResponse> => {
    return backEndUrl.delete(`${commomBase}/delete/${caseId}`);
  };

  // 根据部门受案号上传案卷
  const uploadFileByNum = (bmsah: string): Promise<AxiosResponse> => {
    return uploadByNumUrl.post(`${commomBase}/importByDepartmentCaseNumber`, {
      departmentCaseNumber: bmsah,
    });
  };

  // 获取chat的历史对话记录
  const getChatHistory = (
    caseId: string,
    type: number,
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
    responseType: AxiosRequestConfig["responseType"],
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

  // AI制表
  //开始生成,输入图表要求

  const aiGraphMaker = (
    id: string,
    is_force: boolean,
    format_list: string[],
    graph_id: string,
  ) => {
    return commonAlgorithmEndTestUrl.put("/run-all/AI-graph/maker", {
      id,
      is_force,
      format_list,
      graph_id,
    });
  };

  // 图表生成状态列表
  const aigraphList = (id: string) => {
    return commonAlgorithmEndTestUrl.get("/run-all/AI-graph/list", {
      params: { id },
    });
  };

  // 历史图表结果
  const aigraphResult = (id: string, graph_id: string) => {
    return commonAlgorithmEndTestUrl.get("/run-all/AI-graph/graph_result", {
      params: {
        id,
        graph_id,
      },
    });
  };

  // AI改写证据
  const aiRewrite = (
    id: string,
    original_context: string,
    edit_opinion: string,
    // is_connect_evidence: boolean,
    query_context?: string,
  ) => {
    return commonAlgorithmEndTestUrl.post("/run-all/AI-rewrite", {
      id,
      original_context,
      edit_opinion,
      is_connect_evidence: true,
      query_context,
    });
  };

  // 检察监督结果
  // 参数 案件 ID
  const aiCheckResult = (id: string) => {
    return commonAlgorithmEndTestUrl.get("/run-all/check/check_result", {
      params: { id },
    });
  };

  // 删除聊天记录
  const deleteChatHistory = (caseId: string) => {
    return backEndUrl.delete(`${commomBase}/deleteHistory`, {
      params: { caseId },
    });
  };

  return {
    getDashboardList,
    uploadFile,
    uploadContinue,
    loginByAccount,
    loginAY,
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
    aiGraphMaker,
    aigraphList,
    aigraphResult,
    aiRewrite,
    aiCheckResult,
    deleteChatHistory,
  };
};
