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
    // 对于无需认证的请求（登录、注册、获取学校列表等）直接跳过添加Authorization
    const noAuthPaths = ['/user/login', '/user/register', '/user/verify/code', '/user/password/reset', '/school/detail/all', '/stu/login', '/teacher/login'];
    const requestUrl = config.url || '';
    if (noAuthPaths.some(p => requestUrl.includes(p))) {
      return config;
    }
    // 只有当token是有效字符串时才添加（排除null、undefined、字符串"null"等）
    if (token && typeof token === 'string' && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
      config.headers.Authorization = token;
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
    // 如果响应类型是blob，直接返回response（不处理response.data）
    if (response.config.responseType === 'blob') {
      return response.data; // axios已经将blob放在response.data中
    }
    // if (response.data.code === 500) {
    //   window.location.href = "/404";
    //   return Promise.reject(response.data);
    // }
    return response.data;
  },
  (error) => {
    // 对于blob类型的错误响应，尝试解析JSON错误信息
    if (error.config?.responseType === 'blob' && error.response?.data instanceof Blob) {
      error.response.data.text().then(text => {
        try {
          const jsonError = JSON.parse(text);
          console.error('下载错误:', jsonError);
        } catch {
          console.error('下载错误: 无法解析错误信息');
        }
      });
    }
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
    // 对于无需认证的请求（登录、注册、获取学校列表等）直接跳过添加Authorization
    const noAuthPaths = ['/user/login', '/user/register', '/user/verify/code', '/user/password/reset', '/school/detail/all', '/stu/login', '/teacher/login'];
    const requestUrl = config.url || '';
    if (noAuthPaths.some(p => requestUrl.includes(p))) {
      return config;
    }
    // 只有当token是有效字符串时才添加（排除null、undefined、字符串"null"等）
    if (token && typeof token === 'string' && token !== 'null' && token !== 'undefined' && token.trim() !== '') {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

longRequest.interceptors.response.use(
  (response) => {
    // 如果响应类型是blob，直接返回response.data（axios已经将blob放在response.data中）
    if (response.config.responseType === 'blob') {
      return response.data;
    }
    return response.data;
  },
  async (error) => {
    // 处理404等HTTP错误
    if (error.response?.status === 404) {
      const errorMsg = error.response?.data?.message || '资源不存在，请确认是否已生成课表';
      return Promise.reject(new Error(errorMsg));
    }
    
    // 对于blob类型的错误响应，尝试解析JSON错误信息
    if (error.config?.responseType === 'blob' && error.response?.data) {
      try {
        if (error.response.data instanceof Blob) {
          const text = await error.response.data.text();
          try {
            const jsonError = JSON.parse(text);
            console.error('下载错误:', jsonError);
            return Promise.reject(new Error(jsonError.message || jsonError.data || '下载失败'));
          } catch {
            console.error('下载错误: 无法解析错误信息');
            return Promise.reject(new Error('下载失败'));
          }
        } else if (error.response.data.message) {
          return Promise.reject(new Error(error.response.data.message));
        }
      } catch (parseError) {
        console.error('解析下载错误失败:', parseError);
      }
    }
    return Promise.reject(error);
  }
);
export { request, longRequest };
