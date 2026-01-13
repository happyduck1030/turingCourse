import { request } from "@/utils/request";

export const uploadClass = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("classFile", file);
  return request({
    url: "/upload_file/class",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};

export const uploadAvatar = (file, avaRole) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("role", avaRole);
  return request({
    url: "/upload_file/avatar",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};
export const uploadClassroom = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("classroomFile", file);
  return request({
    url: "/upload_file/classroom",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};
export const uploadCourse = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("courseFile", file);
  return request({
    url: "/upload_file/course",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};
export const uploadStu = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("file", file);

  return request({
    url: "/upload_file/stu",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};
export const uploadTeacher = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("file", file);

  return request({
    url: "/upload_file/teacher",
    method: "POST",
    // 不要手动设置 Content-Type，让浏览器自动设置（包含 boundary）
    data: formData,
  });
};
