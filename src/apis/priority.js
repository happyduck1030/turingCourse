import {request} from '@/utils/request'

//优先级排课设置
export const priorityAPI = (params) => {
  // 直接传递priorityDTOs数组，而不是包装在对象中
  return request({
    url: `/rule/priority?taskId=${params.taskId}`,
    method: 'PUT',
    data: params.priorityDTOs
  })
}

//获取课程优先级
export const getPriorityAPI = (params) => {
  return request({
    url: '/rule/priority',
    method: 'GET',
    params: params
  })
}