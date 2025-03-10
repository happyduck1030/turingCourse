// axios的封装处理
import axios from "axios";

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
    return Promise.reject(error);
  }
);

export { request };
