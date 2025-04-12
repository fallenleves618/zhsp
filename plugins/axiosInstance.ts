import { useRuntimeConfig, defineNuxtPlugin } from "#app";
import axios from "axios";
import type {
  Axios,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

interface BaseUrls {
  backEndUrl: string;
  commonAlgorithmEndUrl: string;
  unifiedLoginUrl: string;
  commonAlgorithmEndTestUrl: string;
  uploadByNumUrl: string;
  similarCaseSearchUrl: string;
  relevanceLegalSearchUrl: string;
}

// 存储多个instance实例
const apiInstances: Record<string, AxiosInstance> = {};

// 创建Axios实例

export default defineNuxtPlugin((nuxtApp) => {
  const createAxiosInstance = (name: keyof BaseUrls): AxiosInstance => {
    if (apiInstances[name]) return apiInstances[name];

    const runtimeConfig = useRuntimeConfig();
    const instance = axios.create({
      baseURL: runtimeConfig.public[name] as string,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // 请求拦截器
    instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = sessionStorage.getItem("token");
        if (token) {
          config.headers.Authorization = token;
        }

        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    instance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error) => {
        if (
          error.code === "ECONNABORTED" &&
          error.message.includes("timeout")
        ) {
          // 处理超时错误
          console.error("请求超时");
          return Promise.reject(new Error("请求超时，请稍后再试"));
        }
        // 抛出错误
        return Promise.reject(error);
      }
    );

    // 存储instance
    apiInstances[name] = instance;
    return instance;
  };
  nuxtApp.provide("createAxiosInstance", createAxiosInstance);
});
