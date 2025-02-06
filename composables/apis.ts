import type { AxiosResponse } from "axios";
import { createAxiosInstance } from "./axiosInstance";

const backEndUrl = createAxiosInstance('backEndUrl');
const uploadByNumUrl = createAxiosInstance('uploadByNumUrl')

// 获取案卷列表
export const getDashboardList = (data: object): Promise<AxiosResponse> => {
  return backEndUrl.get(
    '/case/',
    {
      params: data
    }
  )
}

// 通用上传文件及OCR启动
export const uploadFile = (data: object, signal: AbortSignal): Promise<AxiosResponse> => {
  return backEndUrl.post(
    '/case/ocr-start',
    data,
    {
      headers: {
      'Content-Type': 'multipart/form-data'
      },
      signal
    },
  )
}

// 测试用账号登陆
export const loginByAccount = (data: object): Promise<AxiosResponse> => {
  return backEndUrl.post(
    '/auth/login',
    data,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    }
  )
}

// 根据caseId和步骤获取结果
export const getOcrDataByStep = (caseId: string, step: string): Promise<AxiosResponse> => {
  return backEndUrl.get(
    `/case/ocr-result/${caseId}`,
    {
      params: {
        step
      }
    }
  )
}

// 编辑OCR结果
export const editOcrResult = (caseId: string, step: string, data: object): Promise<AxiosResponse> => {
  return backEndUrl.post(
    `/case/ocr-result/${caseId}?step=${step}`,
    data
  )
}

// 编辑案卷名称及案号等信息
export const editCaseInfo = (caseId: string, data: object): Promise<AxiosResponse> => {
  return backEndUrl.put(
    `/case/${caseId}/`,
    data
  )
}

// 删除案卷
export const deleteCase = (caseId:string): Promise<AxiosResponse> => {
  return backEndUrl.delete(
    `/case/delete/${caseId}`
  )
}

// 根据部门受案号上传案卷
export const uploadFileByNum = (bmsah: string): Promise<AxiosResponse> => {
  return uploadByNumUrl.post(
    '/upload',
    {
      bmsah
    }
  )
}

// 获取chat的历史对话记录
export const getChatHistory = (caseId: string): Promise<AxiosResponse> => {
  return backEndUrl.get(
    `/case/chat-history/${caseId}`,
  )
}