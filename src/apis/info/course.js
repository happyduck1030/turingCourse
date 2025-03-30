import { request } from "@/utils/request";
export const getAllCourse = (data) => {
  return request({
    url: "/course_info/page",
    method: "GET",
    params: data,
  });
};
