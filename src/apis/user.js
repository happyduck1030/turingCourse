import { request } from "@/utils/request";

export const loginAPI = (data) => {
  return request({
    url: "/user/login",
    method: "POST",
    data,
  });
};
export const registerAPI = (data) => {
  return request({
    url: "/user/register",
    method: "POST",
    data,
  });
};
export const logoutAPI = () => {
  return request({
    url: "/user/logout",
    method: "PUT",
  });
};
export const getVerifyCodeAPI = (email) => {
  return request({
    url: "/user/verify/code",
    method: "GET",
    params: email,
  });
};

// 个人信息页面获取信息
export const getUserInfoAPI = () => {
  return request({
    url: "/user/info",
    method: "GET",
  });
};
// 注销
export const deleteAccountAPI = () => {
  return request({
    url: "/user/delete",
    method: "PUT",
  });
};

export const updateUserInfoAPI = (data) => {
  return request({
    url: "/user/update/adminInfo",
    method: "PUT",
    data,
  });
};
