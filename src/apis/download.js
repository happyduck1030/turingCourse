import { request } from "@/utils/request";
// 模板下载
export const downloadClassAPI = () => {
  return request({
    url: "/download_file/class",
    method: "GET",
    responseType: "blob",
  });
};
export const downloadRoomAPI = () => {
  return request({
    url: "/download_file/classroom",
    method: "GET",
    responseType: "blob",
  });
};
export const downloadCourseAPI = () => {
  return request({
    url: "/download_file/course",
    method: "GET",
    responseType: "blob",
  });
};
export const downloadTeaAPI = () => {
  return request({
    url: "/download_file/teacher",
    method: "GET",
    responseType: "blob",
  });
};
export const downloadStuAPI = () => {
  return request({
    url: "/download_file/student",
    method: "GET",
    responseType: "blob",
  });
};
// 课表下载
export const downloadScheduleAPI = (taskId) => {
  return request({
    url: `/course-table/excel/${taskId}`,
    method: "GET",
    responseType: "blob",
  });
};
