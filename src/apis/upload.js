import { request } from "@/utils/request";

export const uploadClass = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request({
    url: "/upload_file/class",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};

export const uploadAvatar = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request({
    url: "/upload_file/avatar",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};
export const uploadClassroom = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request({
    url: "/upload_file/classroom",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};
export const uploadCourse = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request({
    url: "/upload_file/course  ",
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
    },
    data: formData,
  });
};
export const uploadStu = (file) => {
  const formData = new FormData();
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
export const uploadTeacher = (file) => {
  const formData = new FormData();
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
