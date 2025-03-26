import { request } from "@/utils/request";
export const createTaskAPI = (data) => {
  return request({
    url: "/scheduling-task/create",
    method: "POST",
    data,
  });
};
