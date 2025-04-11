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
// 邮箱验证码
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
    method: "DELETE",
  });
};
// 更改个人信息
export const updateUserInfoAPI = (data) => {
  return request({
    url: "/user/update/adminInfo",
    method: "PUT",
    data,
  });
};
// 更改密码
export const changeUserPasswordAPI = ({ email, verifyCode, newPassword }) => {
  return request({
    url: `/user/password/reset?email=${email}&verifyCode=${verifyCode}&newPassword=${newPassword}`,
    method: "PUT",
  });
};
