import axios from 'axios'
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

interface BaseUrls {
  backEndUrl: string,
  commonAlgorithmEndUrl: string,
  uploadByNumUrl: string,
  similarCaseSearchUrl: string,
  relevanceLegalSearchUrl: string
}

export const baseUrls: BaseUrls = {
  backEndUrl: 'http://143.150.82.218:8081',
  commonAlgorithmEndUrl: 'http://143.150.82.218:8006',
  uploadByNumUrl: 'http://143.150.82.218:8082',
  similarCaseSearchUrl: 'http://47.120.59.59:8488',
  relevanceLegalSearchUrl: 'http://47.113.151.240:8080' 
} 

// 存储多个instance实例
const apiInstances: Record<string, AxiosInstance> = {}

// 创建Axios实例
export const createAxiosInstance = (name: keyof BaseUrls): AxiosInstance => {
  if (apiInstances[name]) return apiInstances[name];

  const instacne = axios.create({
    baseURL: baseUrls[name],
    headers: {
      'Content-Type': 'application/json',
    }
  });

  // 请求拦截器
  instacne.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = sessionStorage.getItem('token')
      if (token) {
        config.headers.Authorization = token
      }
      return config;
    },
    (error) => {
      return Promise.reject(error)
    }
  );

  // 响应拦截器
  instacne.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    (error) => {
      // 抛出错误
      return Promise.reject(error);
    }
  )

  // 存储instance
  apiInstances[name] = instacne;
  return instacne;

}