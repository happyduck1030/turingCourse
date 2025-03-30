import { request } from "@/utils/request";
export const getAllRoom = (data) => {
  return request({
    url: "/classroom/page",
    method: "GET",
    params: data,
  });
};
