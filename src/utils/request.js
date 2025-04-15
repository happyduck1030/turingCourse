// axios的封装处理
import axios from "axios";
import useUserStore from "@/stores/modules/userStore";
// 1.根域名配置
// 2.超时时间
// 3.请求拦截器/相应拦截器

const request = axios.create({
  // baseURL: "https://turingteam.xyz:18080",
  baseURL: "/api",
  timeout: 15000,
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token;
    if (token) {
      config.headers.Authorization = `${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // if (response.data.code === 500) {
    //   window.location.href = "/404";
    //   return Promise.reject(response.data);
    // }
    return response.data;
  },
  (error) => {
    // if (error.response?.status === 401) {
    //   useUserStore.getState().logout();
    //   window.location.href = "/login";
    // } else if (error.response?.status === 404) {
    //   window.location.href = "/404";
    // }
    return Promise.reject(error);
  }
);
// 新的axios实例：专门用于长时间请求
const longRequest = axios.create({
  baseURL: "/api",
  timeout: 1800000, // 30分钟
});

longRequest.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token;
    if (token) {
      config.headers.Authorization = `${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

longRequest.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    return Promise.reject(error);
  }
);
export { request, longRequest };
