import { request } from "@/utils/request";
export const deleteRoom = (taskId) => {
  return request({
    url: `/classroom/delete/${taskId}`,
    method: "DELETE",
  });
};
export const deleteClass = (taskId) => {
  return request({
    url: `/class/deleteAll/${taskId}`,
    method: "DELETE",
  });
};
export const deleteCourse = (taskId) => {
  return request({
    url: `/course_info/deleteAll/${taskId}`,
    method: "POST",
  });
};
