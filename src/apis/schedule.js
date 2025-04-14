import { request } from "@/utils";

// 获取班级课表
export const getClassSchedule = (data) => {
  return request({
    url: "/course-table/class",
    method: "POST",
    data,
  });
};

// 获取教师课表
export const getTeacherSchedule = (data) => {
  return request({
    url: "/course-table/teacher",
    method: "POST",
    data,
  });
};
// 调整课表
export const adjustCourseAPI = (data) => {
  return request({
    url: "/course-table/adjust",
    method: "PUT",
    data,
  });
};
