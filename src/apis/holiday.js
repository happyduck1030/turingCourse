
import { request } from '@/utils/request'

// 获取假期列表
export const getHolidaysAPI = (params) => {
  return request({
    url: `/adjust-course/${params.taskId}`,
    method: 'GET'
  })
}

// 添加假期
export const addHolidayAPI = (data) => {
  return request({
    url: '/adjust-course',
    method: 'POST',
    data: {
      taskId: data.taskId,
      remark: data.remark,
      startDate: data.startDate,
      endDate: data.endDate
    }
  })
}

// 更新假期
export const updateHolidayAPI = (data) => {
  return request({
    url: `/adjust-course/${data.id}`,
    method: 'PUT',
    data: {
      taskId: data.taskId,
      remark: data.remark,
      startDate: data.startDate,
      endDate: data.endDate
    }
  })
}

// 删除假期
export const deleteHolidayAPI = (id) => {
  return request({
    url: `/adjust-course/${id}`,
    method: 'DELETE'
  })
}

// 启用/禁用假期
export const toggleHolidayStatusAPI = (data) => {
  return request({
    url: `/adjust-course/status/${data.taskId}`,
    method: 'PUT',
    data: {
      id: data.id,
      status: data.status
    }
  })
}