import {request} from '@/utils/request'
import useUserStore from "@/stores/modules/userStore";

//班级不排课
export const classScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/class',
    method: 'POST',
    data: {
      taskId: params.taskId,
      classCodes: params.classCodes,
      classNames: params.classNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}

//删除班级不排课时间
export const deleteClassScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/class',
    method: 'DELETE',
    data: {
      taskId: params.taskId,
      classCodes: params.classCodes,
      classNames: params.classNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}

//教师不排课
export const teacherScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/teacher',
    method: 'POST',
    data: {
      taskId: params.taskId,
      teacherCodes: params.teacherCodes,
      teacherNames: params.teacherNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}

//删除教师不排课时间
export const deleteTeacherScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/teacher',
    method: 'DELETE',
    data: {
      taskId: params.taskId,
      teacherCodes: params.teacherCodes,
      teacherNames: params.teacherNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}


//下载不排课模板
export const downloadUnscheduledTemplateAPI = () => {
  return request({
    url: `/download_file/un-course`,
    method: 'GET',
    responseType: 'blob',
    headers: {
      'Authorization': useUserStore.getState().token
    }
  })
}

//上传不排课Excel
export const uploadUnscheduledExcelAPI = (params) => {
    console.log(params);
  const formData = new FormData();
  formData.append('file', params.file);
  
  console.log('上传文件:', params.file); // 添加日志检查文件对象
  
  return request({
    url: `/rule/unscheduled/excel/${params.taskId}`,
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}

//设置连续排课
export const setContinueScheduleAPI = (params) => {
 // 检查是否输出 File 对象
  return request({
    url: '/rule/continue',
    method: 'PUT',
    data: {
      taskId: params.taskId,
      twoContinueStart: params.twoContinueStart,
      fourContinueStart: params.fourContinueStart,
      theoryCourse: params.theoryCourse,
      experimentCourse: params.experimentCourse, // 修正参数名
      computerCourse: params.computerCourse,
      strategy: params.strategy
    }
  })
}

//查询连续排课
export const getContinueScheduleAPI = (params) => {
  return request({
    url: `/rule/continue/${params.taskId}`,
    method: 'GET',
    params: {
      taskId: params.taskId
    }
  })
}

//合班
// 合班课程
export const mergeCoursesAPI = (mergeCourseDTO) => {
  return request({
    url: '/course_info/merge',
    method: 'POST',
    data: mergeCourseDTO  // 直接传递整个 DTO 对象
  })
}

//拆分合班
export const splitCoursesAPI = (params) => {
  console.log(params)
  return request({
    url: '/course_info/split',
    method: 'DELETE',
    params: {
      taskId: params.taskId,
      courseCode: params.courseCode,
      classComposition: params.classComposition
    }
  })
}
//查询合班
export const getMergedCoursesAPI = (params) => {
  console.log(params)
  return request({
    url: `/course_info/queryMerge`,
    method: 'GET',
    params: {
      taskId: params.taskId,
      courseCode: params.courseCode,
    }
  })
}

//预排设置
export const preScheduleAPI = (params) => {
  return request({
    url: '/rule/pre',
    method: 'PUT',
    data: {
      taskId: params.taskId,
      preCourse: params.preCourse,
      preTeacher: params.preTeacher,
      preClass: params.preClass,
      preRoom: params.preRoom,
      preTime: params.preTime,
    }
  })
}


// 添加预排课
export const addPreCourseAPI = (params) => {
  return request({
    url: '/rule/pre-course',
    method: 'POST',
    data: {
      taskId: params.taskId,
      courseCode: params.courseCode,
      courseName: params.courseName,
      week: params.week,
      classPeriod: params.classPeriod
    }
  })
}

// 删除预排课
export const deletePreCourseAPI = (params) => {
  return request({
    url: '/rule/pre-course',
    method: 'DELETE',
    data: {
      taskId: params.taskId,
      courseCode: params.courseCode,
      courseName: params.courseName,
      week: params.week,
      classPeriod: params.classPeriod
    }
  })
}

// 查询预排课
export const getPreCourseAPI = (params) => {
  return request({
    url: `/rule/pre-course/${params.taskId}`,
    method: 'GET',
    params: {
      courseCode: params.courseCode,
      week: params.week
    }
  })
}

// 清空预排课
export const clearPreCourseAPI = (params) => {
  return request({
    url: `/rule/pre-course/${params.taskId}`,
    method: 'DELETE',
    params: {
      courseCode: params.courseCode
    }
  })
}

// 上传预排课Excel
export const uploadPreCourseExcelAPI = (params) => {
  return request({
    url: `/rule/pre-course/excel/${params.taskId}`,
    method: 'POST',
    data: params.file,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

//下载预排课Excel
export const downloadPreCourseExcelAPI = (params) => {
  return request({
    url: `/rule/pre-course/excel/${params.taskId}`,
    method: 'GET',
    responseType: 'blob',
  })
}

//下载预排课模板
export const downloadPreCourseTemplateAPI = () => {
  return request({
    url: `/download_file/un-course`,
    method: 'GET',
    responseType: 'blob',
    headers: {
      'Authorization': useUserStore.getState().token
    }
  })
}


//查询班级不排课时间
export const getClassUnscheduledAPI = (params) => {
  return request({
    url: `/rule/unscheduled/class/${params.taskId}`,
    method: 'GET',
    params: {
      classCodes: params.classCodes,
      week: params.week
    }
  })
}

//查询教师不排课时间
export const getTeacherUnscheduledAPI = (params) => {
  return request({
    url: `/rule/unscheduled/teacher/${params.taskId}`,
    method: 'GET',
    params: {
      teacherCodes: params.teacherCodes,
      week: params.week
    }
  })
}

//课程不排课
export const courseScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/course',
    method: 'POST',
    data: {
      taskId: params.taskId,
      courseCodes: params.courseCodes,
      courseNames: params.courseNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}

//删除课程不排课时间
export const deleteCourseScheduleAPI = (params) => {
  return request({
    url: '/rule/unscheduled/course',
    method: 'DELETE',
    data: {
      taskId: params.taskId,
      courseCodes: params.courseCodes,
      courseNames: params.courseNames,
      week: params.week,
      unscheduledTimes: params.unscheduledTimes
    }
  })
}

//查询课程不排课时间
export const getCourseUnscheduledAPI = (params) => {
  return request({
    url: `/rule/unscheduled/course/${params.taskId}`,
    method: 'GET',
    params: {
      courseCodes: params.courseCodes,
      week: params.week
    }
  })
}

//生成课表
export const generateScheduleAPI = (params) => {
  return request({
    url: `/rule/generate/${params.taskId}`,
    method: 'POST',
    params: {
      startDate: params.startDate,
    }
  })
}
//查询课表生成状态
export const getScheduleStatusAPI = (params) => {
  return request({
    url: `/course-table/status/${params.taskId}`,
    method: 'GET',
    params: {
      taskId: params.taskId
    }
  })
}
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
//生成调课后的课程表
export const generateAdjustScheduleAPI = (params) => {
  return request({
    url: `/adjust-course/generate/${params.taskId}`,
    method: 'POST',
  })
}