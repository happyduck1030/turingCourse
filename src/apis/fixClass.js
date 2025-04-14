import {request} from '@/utils/request'

// 绑定课程到教室
export const bindCourseToRoomAPI = (params) => {
  return request({
    url: '/classroom/bind/course',
    method: 'POST',
    params: {
      taskId: params.taskId,
      classroomCode: params.classroomCode,
      courseCode: params.courseCode
    }
  })
}

// 绑定班级到教室
export const bindClassToRoomAPI = (params) => {
  return request({
    url: '/classroom/bind/class',
    method: 'PUT',
    params: {
      taskId: params.taskId,
      classroomCode: params.classroomCode,
      classCode: params.classCode
    }
  })
}

//解除课程对教室的绑定
export const unbindCourseToRoomAPI = (params) => {
  return request({
    url: `/course_info/close/classroom/${params.id}`,
    method: 'DELETE',
    params: { 
      classroomCode: params.classroomCode,
    }
  })
}

//解除班级对教室的绑定
export const unbindClassToRoomAPI = (params) => {
  return request({
    url: `/class/close/${params.id}`,
    method: 'DELETE',
    params: {
      classroomCode: params.classroomCode,
    }
  })
}