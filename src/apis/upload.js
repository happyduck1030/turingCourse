import { request } from "@/utils/request";

export const uploadClass = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("classFile", file);
  return request({
    url: "/upload_file/class",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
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
    headers: {
      "Content-Type": "multipart/form-data",
    },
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
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};
export const uploadCourse = (taskId, file) => {
  const formData = new FormData();
  formData.append("taskId", taskId);
  formData.append("courseFile", file);
  return request({
    url: "/upload_file/course  ",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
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
    headers: {
      "Content-Type": "multipart/form-data",
    },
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
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};
