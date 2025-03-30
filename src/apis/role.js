import { request } from "@/utils/request";
// 学生
export const stuLoginAPI = (data) => {
  return request({
    url: "/stu/login",
    method: "POST",
    data,
  });
};
export const getStuInfoAPI = () => {
  return request({
    url: "/stu/info",
    method: "GET",
  });
};

export const stuLogoutAPI = () => {
  return request({
    url: "/stu/logout",
    method: "POST",
  });
};
export const updateStuInfoAPI = (data) => {
  return request({
    url: "/stu/update/info",
    method: "PUT",
    data,
  });
};
// 教师
export const teaLoginAPI = (data) => {
  return request({
    url: "/teacher/login",
    method: "POST",
    data,
  });
};
export const getTeaInfoAPI = () => {
  return request({
    url: "/teacher/info",
    method: "GET",
  });
};

export const teaLogoutAPI = () => {
  return request({
    url: "/teacher/logout",
    method: "POST",
  });
};
export const updateTeaInfoAPI = (data) => {
  return request({
    url: "/teacher/update/info",
    method: "PUT",
    data,
  });
};
