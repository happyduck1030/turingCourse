
import {request} from '@/utils/request'

//班级信息
export const getClassInfoAPI = (params) => {
  return request({
    url: '/class/page',
    method: 'GET',
    params: {  // 修改为 params 而不是 data
      taskId: params?.taskId || 0,
      page: params?.page || 1,
      size: params?.size || 1000
    }
  })
}

//获取任课信息
export const getTeacherInfoAPI = (params) => {
  return request({
    url: '/course_info/page',
    method: 'GET',
    params: {  
      taskId: params?.taskId || 0,
      page: params?.page || 1,
      size: params?.size || 1000
    }
  })
}

//获取教室信息
export const getRoomInfoAPI = (params) => {
  return request({
    url: '/classroom/page',
    method: 'GET',
    params: {  
      taskId: params?.taskId || 0,
      page: params?.page || 1,
      size: params?.size || 1000
    }
  })
}