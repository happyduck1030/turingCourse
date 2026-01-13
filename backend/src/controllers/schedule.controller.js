import CourseTable from '../models/CourseTable.js';
import ScheduleStatus from '../models/ScheduleStatus.js';
import { successResponse, errorResponse } from '../utils/response.js';

import mongoose from 'mongoose';

export const getScheduleStatus = async (req, res) => {
  try {
    let { taskId } = req.params;
    
    // 如果 taskId 是 "0" 或无效，返回错误
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.status(400).json(errorResponse('请提供有效的 taskId'));
    }
    
    // 如果 taskId 不是有效的 ObjectId，返回错误
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json(errorResponse('无效的 taskId'));
    }
    
    // 确保 taskId 是 ObjectId 类型
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    const status = await ScheduleStatus.findOne({ taskId: objectIdTaskId });
    const defaultStatus = { taskId: objectIdTaskId, type: 0, status: 0 };
    const resultStatus = status || defaultStatus;
    
    res.json(successResponse({
      taskId: resultStatus.taskId,
      type: resultStatus.type || 0,
      status: resultStatus.status || 0,
      typeDesc: resultStatus.type === 0 ? '排课' : '调课',
      statusDesc: resultStatus.status === 0 ? '未生成' : resultStatus.status === 1 ? '正在生成' : '已生成'
    }));
  } catch (error) {
    console.error('获取课表状态失败:', error);
    res.status(500).json(errorResponse(error.message || '获取课表状态失败'));
  }
};

export const downloadScheduleExcel = async (req, res) => {
  try {
    const { taskId } = req.params;
    
    // 验证 taskId
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.status(400).json(errorResponse('请提供有效的 taskId'));
    }
    
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json(errorResponse('无效的 taskId'));
    }
    
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    // 获取所有课表数据
    const schedules = await CourseTable.find({ taskId: objectIdTaskId }).sort({ week: 1, datetime: 1, classPeriod: 1 });
    
    if (schedules.length === 0) {
      console.log(`[downloadScheduleExcel] 任务 ${objectIdTaskId} 没有找到课表数据`);
      return res.status(404).json(errorResponse('没有找到课表数据，请先生成课表'));
    }
    
    console.log(`[downloadScheduleExcel] 找到 ${schedules.length} 条课表数据，开始生成Excel`);
    
    // 使用 excelService 生成 Excel
    const { createExcel } = await import('../services/excelService.js');
    
    // 准备数据：按周次、班级分组
    const headers = ['周次', '星期', '节次', '课程编号', '课程名称', '教师工号', '教师名称', 
                     '班级编号', '班级名称', '教室编号', '教室名称', '教学楼', '楼层', '日期时间'];
    
    const excelData = schedules.map(schedule => {
      const date = new Date(schedule.datetime);
      let dayOfWeek = date.getDay();
      dayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
      const weekDayNames = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];
      
      return [
        schedule.week,
        weekDayNames[dayOfWeek],
        schedule.classPeriod,
        schedule.courseCode,
        schedule.courseName,
        schedule.teacherCode,
        schedule.teacherName,
        schedule.classCode,
        schedule.className,
        schedule.classroomCode,
        schedule.classroomName,
        schedule.teachingBuilding || '',
        schedule.level || 0,
        date.toLocaleString('zh-CN')
      ];
    });
    
    const buffer = await createExcel(excelData, headers, '课程表');
    
    // 设置响应头
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="课程表_${taskId}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    console.error('下载课表Excel失败:', error);
    res.status(500).json(errorResponse(error.message || '下载课表失败'));
  }
};

export const getClassSchedule = async (req, res) => {
  try {
    let { taskId, className, classId, week } = req.body;
    
    // 如果 taskId 是 "0" 或无效，返回错误
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.status(400).json(errorResponse('请提供有效的 taskId'));
    }
    
    // 如果 taskId 不是有效的 ObjectId，返回错误
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json(errorResponse('无效的 taskId'));
    }
    
    // 确保 taskId 是 ObjectId 类型
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    // Debug: 输出该任务的总课表数量，帮助定位是否存在生成数据
    const totalCount = await CourseTable.countDocuments({ taskId: objectIdTaskId });
    console.log(`[getClassSchedule] total CourseTable count for task ${objectIdTaskId}: ${totalCount}`);
    if (totalCount > 0) {
      const sample = await CourseTable.findOne({ taskId: objectIdTaskId }).lean().limit(1);
      console.log('[getClassSchedule] sample record:', sample);
    }
    
    // 构建查询条件，稳健地解析 week
    const query = { taskId: objectIdTaskId };
    if (week) {
      const parsedWeek = parseInt(week);
      if (!isNaN(parsedWeek)) {
        query.week = parsedWeek;
      } else {
        console.warn('[getClassSchedule] 无效的 week 参数:', week);
      }
    }
    if (className) query.className = className;
    if (classId) query.classCode = classId.toString();
    
    console.log('[getClassSchedule] 查询条件:', JSON.stringify(query));
    const schedules = await CourseTable.find(query);
    console.log(`[getClassSchedule] 找到 ${schedules.length} 条课表数据`);
    
    // 为每条记录添加 dayOfWeek 和计算后的 classPeriod（用于前端显示）
    const schedulesWithDayOfWeek = schedules.map(schedule => {
      const scheduleObj = schedule.toObject();
      const date = new Date(schedule.datetime);
      // 获取星期几（0=周日，1=周一，...，6=周六）
      let dayOfWeek = date.getDay();
      // 转换为1=周一，...，7=周日
      dayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
      
      // 计算前端使用的 classPeriod：dayOfWeek * 8 + classPeriod
      // 但前端使用的是：colIndex * 8 + (rowIndex + 1)
      // 其中 colIndex = dayOfWeek - 1, rowIndex = classPeriod - 1
      // 所以应该是：(dayOfWeek - 1) * 8 + classPeriod
      scheduleObj.dayOfWeek = dayOfWeek;
      scheduleObj.displayPeriod = (dayOfWeek - 1) * 8 + schedule.classPeriod;
      
      if (schedules.length <= 5) {
        console.log(`[getClassSchedule] 数据示例:`, {
          week: scheduleObj.week,
          dayOfWeek,
          classPeriod: schedule.classPeriod,
          displayPeriod: scheduleObj.displayPeriod,
          courseName: scheduleObj.courseName,
          className: scheduleObj.className
        });
      }
      
      return scheduleObj;
    });
    
    console.log(`[getClassSchedule] 返回 ${schedulesWithDayOfWeek.length} 条数据`);
    res.json(successResponse(schedulesWithDayOfWeek));
  } catch (error) {
    console.error('获取班级课表失败:', error);
    res.status(500).json(errorResponse(error.message || '获取班级课表失败'));
  }
};

export const getTeacherSchedule = async (req, res) => {
  try {
    let { taskId, teacherCode, teacherName, week } = req.body;
    
    // 如果 taskId 是 "0" 或无效，返回错误
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.status(400).json(errorResponse('请提供有效的 taskId'));
    }
    
    // 如果 taskId 不是有效的 ObjectId，返回错误
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json(errorResponse('无效的 taskId'));
    }
    
    // 确保 taskId 是 ObjectId 类型
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    // Debug: 输出该任务的总课表数量，帮助定位是否存在生成数据
    const totalCount = await CourseTable.countDocuments({ taskId: objectIdTaskId });
    console.log(`[getTeacherSchedule] total CourseTable count for task ${objectIdTaskId}: ${totalCount}`);
    if (totalCount > 0) {
      const sample = await CourseTable.findOne({ taskId: objectIdTaskId }).lean().limit(1);
      console.log('[getTeacherSchedule] sample record:', sample);
    }
    
    // 构建查询条件，稳健地解析 week
    const query = { taskId: objectIdTaskId };
    if (week) {
      const parsedWeek = parseInt(week);
      if (!isNaN(parsedWeek)) {
        query.week = parsedWeek;
      } else {
        console.warn('[getTeacherSchedule] 无效的 week 参数:', week);
      }
    }
    if (teacherCode) query.teacherCode = teacherCode;
    if (teacherName) query.teacherName = teacherName;
    
    console.log('[getTeacherSchedule] 查询条件:', JSON.stringify(query));
    const schedules = await CourseTable.find(query);
    console.log(`[getTeacherSchedule] 找到 ${schedules.length} 条课表数据`);
    
    // 为每条记录添加 dayOfWeek 和计算后的 classPeriod（用于前端显示）
    const schedulesWithDayOfWeek = schedules.map(schedule => {
      const scheduleObj = schedule.toObject();
      const date = new Date(schedule.datetime);
      // 获取星期几（0=周日，1=周一，...，6=周六）
      let dayOfWeek = date.getDay();
      // 转换为1=周一，...，7=周日
      dayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
      
      // 计算前端使用的 classPeriod：(dayOfWeek - 1) * 8 + classPeriod
      scheduleObj.dayOfWeek = dayOfWeek;
      scheduleObj.displayPeriod = (dayOfWeek - 1) * 8 + schedule.classPeriod;
      
      return scheduleObj;
    });
    
    console.log(`[getTeacherSchedule] 返回 ${schedulesWithDayOfWeek.length} 条数据`);
    res.json(successResponse(schedulesWithDayOfWeek));
  } catch (error) {
    console.error('获取教师课表失败:', error);
    res.status(500).json(errorResponse(error.message || '获取教师课表失败'));
  }
};

export const adjustSchedule = async (req, res) => {
  try {
    const { taskId, originalId, week, classPeriod } = req.body;
    await CourseTable.findByIdAndUpdate(originalId, { week, classPeriod });
    res.json(successResponse('调整成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};



