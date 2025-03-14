import { request } from '@/utils/request';

// 登录接口
export const loginAPI = (data) => {
  return request({
    url: '/api/user/login',
    method: 'POST',
    data
  });
};

// 获取用户信息接口
export const getUserInfoAPI = () => {
  return request({
    url: '/api/user/info',
    method: 'GET'
  });
};

// 登出接口
export const logoutAPI = () => {
  return request({
    url: '/api/user/logout',
    method: 'POST'
  });
};