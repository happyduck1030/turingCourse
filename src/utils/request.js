// axios的封装处理
import axios from "axios";
import useUserStore from "@/stores/modules/userStore";
// 1.根域名配置
// 2.超时时间
// 3.请求拦截器/相应拦截器

const request = axios.create({
  baseURL: "http://localhost:3000",
  timeout: 5000,
});

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const token = useUserStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      useUserStore.getState().logout();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export { request };
