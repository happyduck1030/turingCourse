import { request } from "@/utils/request";
export const getAllClass = (data) => {
  return request({
    url: "/class/page",
    method: "GET",
    params: data,
  });
};
export const getClassByCondition = (data) => {
  return request({
    url: "/class/page/condition",
    method: "GET",
    params: data,
  });
};

export const getClassById = (id) => {
  return request({
    url: `/course_info/${id}`,
    method: "GET",
  });
};
