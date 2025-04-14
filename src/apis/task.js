import { request } from "@/utils/request";
export const createTaskAPI = (data) => {
  return request({
    url: "/scheduling-task/create",
    method: "POST",
    data,
  });
};

export const copyTaskAPI = (taskId) => {
  return request({
    url: `/scheduling-task/copy/${taskId}`,
    method: "POST",
  });
};

export const searchTaskAPI = ({ page, size }) => {
  return request({
    url: `/scheduling-task/page?page=${page}&size=${size}`,
    method: "PUT",
  });
};

export const changeStatusAPI = (taskId) => {
  return request({
    url: `/scheduling-task/status/${taskId}`,
    method: "PUT",
  });
};
export const publishTaskAPI = ({ task_id, schoolCode, type }) => {
  return request({
    url: `/scheduling-task/publish/${task_id}`,
    method: "PUT",
    params: {
      schoolCode,
      type,
    },
  });
};
export const deleteTaskAPI = (taskId) => {
  return request({
    url: `/scheduling-task/delete/${taskId}`,
    method: "DELETE",
  });
};
