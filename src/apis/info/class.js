import { request } from "@/utils/request";
export const getAllClass = (data) => {
  return request({
    url: "/class/page",
    method: "GET",
    params: data,
  });
};
