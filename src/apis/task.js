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

export const searchTaskAPI = (data) => {
  return request({
    url: "/scheduling-task/page",
    method: "PUT",
    data,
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
