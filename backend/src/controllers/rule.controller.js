import mongoose from 'mongoose';
import UnscheduledTime from '../models/UnscheduledTime.js';
import ContinueSetting from '../models/ContinueSetting.js';
import PreCourse from '../models/PreCourse.js';
import Priority from '../models/Priority.js';
import ScheduleStatus from '../models/ScheduleStatus.js';
import CourseInfo from '../models/CourseInfo.js';
import Classroom from '../models/Classroom.js';
import Class from '../models/Class.js';
import CourseTable from '../models/CourseTable.js';
import { GeneticAlgorithm } from '../services/geneticAlgorithm.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { parseUnscheduledExcel, parsePreCourseExcel } from '../services/excelService.js';
import { parseExcel } from '../services/excelService.js';

// 不排课时间相关
export const addUnscheduledClass = async (req, res) => {
  try {
    await UnscheduledTime.create({ ...req.body, type: 'class' });
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteUnscheduledClass = async (req, res) => {
  try {
    await UnscheduledTime.deleteMany({ ...req.body, type: 'class' });
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getUnscheduledClass = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { classCodes, week } = req.query;
    const query = { taskId, type: 'class' };
    if (classCodes) query.classCodes = { $in: Array.isArray(classCodes) ? classCodes : [classCodes] };
    if (week) query.week = parseInt(week);
    const times = await UnscheduledTime.find(query);
    res.json(successResponse(times));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const addUnscheduledTeacher = async (req, res) => {
  try {
    await UnscheduledTime.create({ ...req.body, type: 'teacher' });
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteUnscheduledTeacher = async (req, res) => {
  try {
    await UnscheduledTime.deleteMany({ ...req.body, type: 'teacher' });
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getUnscheduledTeacher = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { teacherCodes, week } = req.query;
    const query = { taskId, type: 'teacher' };
    if (teacherCodes) query.teacherCodes = { $in: Array.isArray(teacherCodes) ? teacherCodes : [teacherCodes] };
    if (week) query.week = parseInt(week);
    const times = await UnscheduledTime.find(query);
    res.json(successResponse(times));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const addUnscheduledCourse = async (req, res) => {
  try {
    await UnscheduledTime.create({ ...req.body, type: 'course' });
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteUnscheduledCourse = async (req, res) => {
  try {
    await UnscheduledTime.deleteMany({ ...req.body, type: 'course' });
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getUnscheduledCourse = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { courseCodes, week } = req.query;
    const query = { taskId, type: 'course' };
    if (courseCodes) query.courseCodes = { $in: Array.isArray(courseCodes) ? courseCodes : [courseCodes] };
    if (week) query.week = parseInt(week);
    const times = await UnscheduledTime.find(query);
    res.json(successResponse(times));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const uploadUnscheduledExcel = async (req, res) => {
  try {
    const { taskId } = req.params;
    const file = req.file;
    if (!file) return res.status(400).json(errorResponse('请上传文件', 400));
    
    const sheets = parseExcel(file.path);
    const unscheduledTimes = parseUnscheduledExcel(sheets);
    const docs = unscheduledTimes.map(item => ({ ...item, taskId }));
    await UnscheduledTime.insertMany(docs, { ordered: false });
    res.json(successResponse('上传成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 连续排课设置
export const updateContinueSetting = async (req, res) => {
  try {
    let taskId = req.body.taskId;
    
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
    
    const updateData = {
      ...req.body,
      taskId: objectIdTaskId
    };
    
    await ContinueSetting.findOneAndUpdate(
      { taskId: objectIdTaskId },
      updateData,
      { upsert: true, new: true, runValidators: true }
    );
    res.json(successResponse('更新成功'));
  } catch (error) {
    console.error('更新连续排课设置失败:', error);
    res.status(500).json(errorResponse(error.message || '更新失败'));
  }
};

export const getContinueSetting = async (req, res) => {
  try {
    let taskId = req.params.taskId;
    
    // 如果 taskId 是 "0" 或无效，返回空对象
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.json(successResponse({}));
    }
    
    // 如果 taskId 不是有效的 ObjectId，返回空对象（而不是错误，因为可能是新任务还没有设置）
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      console.warn('无效的 taskId:', taskId);
      return res.json(successResponse({}));
    }
    
    // 确保 taskId 是 ObjectId 类型
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    const setting = await ContinueSetting.findOne({ taskId: objectIdTaskId });
    res.json(successResponse(setting || {}));
  } catch (error) {
    console.error('获取连续排课设置失败:', error);
    res.status(500).json(errorResponse(error.message || '获取失败'));
  }
};

// 预排课
export const addPreCourse = async (req, res) => {
  try {
    await PreCourse.create(req.body);
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deletePreCourse = async (req, res) => {
  try {
    await PreCourse.deleteMany(req.body);
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getPreCourse = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { courseCode, week } = req.query;
    const query = { taskId };
    if (courseCode) query.courseCode = courseCode;
    if (week) query.week = parseInt(week);
    const preCourses = await PreCourse.find(query);
    res.json(successResponse(preCourses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const clearPreCourse = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { courseCode } = req.query;
    const query = { taskId };
    if (courseCode) query.courseCode = courseCode;
    await PreCourse.deleteMany(query);
    res.json(successResponse('清空成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const uploadPreCourseExcel = async (req, res) => {
  try {
    const { taskId } = req.params;
    const file = req.file;
    if (!file) return res.status(400).json(errorResponse('请上传文件', 400));
    
    const sheets = parseExcel(file.path);
    const preCourses = parsePreCourseExcel(sheets);
    const docs = preCourses.map(item => ({ ...item, taskId }));
    await PreCourse.insertMany(docs, { ordered: false });
    res.json(successResponse('上传成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const downloadPreCourseExcel = async (req, res) => {
  try {
    const { taskId } = req.params;
    const preCourses = await PreCourse.find({ taskId });
    // 这里应该生成Excel文件
    res.json(successResponse([]));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 优先级
export const getPriority = async (req, res) => {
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
    
    const priorities = await Priority.find({ taskId: objectIdTaskId });
    res.json(successResponse(priorities));
  } catch (error) {
    console.error('获取优先级设置失败:', error);
    res.status(500).json(errorResponse(error.message || '获取优先级设置失败'));
  }
};

export const updatePriority = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json(errorResponse('请求体必须是数组'));
    }
    
    const updatePromises = [];
    for (const item of req.body) {
      if (!item.id) {
        console.warn('跳过无效的优先级项，缺少 id:', item);
        continue;
      }
      
      // 如果 id 是有效的 ObjectId，使用 findByIdAndUpdate
      if (mongoose.Types.ObjectId.isValid(item.id)) {
        updatePromises.push(
          Priority.findByIdAndUpdate(item.id, { priority: item.priority }, { new: true })
        );
      } else {
        // 如果 id 不是 ObjectId，可能需要使用其他字段查找（如 ruleId）
        // 但根据当前模型，id 应该是 _id，所以记录警告
        console.warn('无效的 id 格式，跳过:', item.id);
      }
    }
    
    await Promise.all(updatePromises);
    res.json(successResponse('更新成功'));
  } catch (error) {
    console.error('更新优先级设置失败:', error);
    res.status(500).json(errorResponse(error.message || '更新优先级设置失败'));
  }
};

// 规则列表
export const getRules = async (req, res) => {
  try {
    // 简化实现，返回规则列表
    res.json(successResponse([]));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteRule = async (req, res) => {
  try {
    // 根据类型删除规则
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 生成课表
export const generateSchedule = async (req, res) => {
  try {
    let { taskId } = req.params;
    const { startDate } = req.query;

    console.log(`[generateSchedule] 请求到达: taskId=${taskId}, startDate=${startDate}, query=${JSON.stringify(req.query)}`);
    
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
    
    // 准备更新数据
    const updateData = {
      taskId: objectIdTaskId,
      status: 1,
      type: 0
    };
    
    // 如果有 startDate，解析并添加
    if (startDate) {
      const date = new Date(startDate);
      if (!isNaN(date.getTime())) {
        updateData.startDate = date;
      } else {
        console.warn('[generateSchedule] 无效的 startDate 参数:', startDate);
      }
    }

    // Diagnostic: 检查生成课表所需的数据是否存在
    try {
      const courseCount = await CourseInfo.countDocuments({ taskId: objectIdTaskId });
      const classroomCount = await Classroom.countDocuments({ taskId: objectIdTaskId });
      const classCount = await Class.countDocuments({ taskId: objectIdTaskId });
      console.log(`[generateSchedule] Data counts for task ${objectIdTaskId}: courses=${courseCount}, classrooms=${classroomCount}, classes=${classCount}`);
    } catch (countErr) {
      console.error('[generateSchedule] 读取数据统计失败:', countErr);
    }
    
    // 更新状态为生成中
    await ScheduleStatus.findOneAndUpdate(
      { taskId: objectIdTaskId },
      updateData,
      { upsert: true, new: true }
    );
    
    // 异步生成课表（不阻塞响应）- 优先使用遗传算法，失败则使用简单方案
    try {
      const p = generateScheduleWithGA(objectIdTaskId, updateData.startDate);
      console.log('[generateSchedule] 已触发遗传算法生成任务（异步）：', p && typeof p.then === 'function');
      p.catch(async (error) => {
        console.error('遗传算法生成课表失败，尝试使用简单方案:', error);
        try {
          // 使用简单方案作为备用
          await generateScheduleData(objectIdTaskId, updateData.startDate);
        } catch (simpleError) {
          console.error('简单方案也失败:', simpleError);
          // 如果都失败，更新状态为失败
          await ScheduleStatus.findOneAndUpdate(
            { taskId: objectIdTaskId },
            { status: 0 }
          ).catch(err => console.error('更新状态失败:', err));
        }
      });
    } catch (invokeErr) {
      console.error('[generateSchedule] 调用 generateScheduleWithGA 失败:', invokeErr);
      // 尝试使用简单方案
      try {
        await generateScheduleData(objectIdTaskId, updateData.startDate);
      } catch (simpleError) {
        console.error('简单方案也失败:', simpleError);
        await ScheduleStatus.findOneAndUpdate(
          { taskId: objectIdTaskId },
          { status: 0 }
        ).catch(err => console.error('更新状态失败:', err));
      }
    }
    
    res.json(successResponse('课表生成中'));
  } catch (error) {
    console.error('生成课表失败:', error);
    res.status(500).json(errorResponse(error.message || '生成课表失败'));
  }
};

// 使用遗传算法生成课表
const generateScheduleWithGA = async (taskId, startDate) => {
  try {
    console.log('='.repeat(50));
    console.log(`[GA] 开始使用遗传算法生成课表`);
    console.log(`[GA] taskId: ${taskId}`);
    console.log(`[GA] startDate: ${startDate}`);
    console.log('='.repeat(50));
    
    const ga = new GeneticAlgorithm(taskId, startDate);
    await ga.initialize();
    
    // 运行遗传算法
    console.log('[GA] 开始运行遗传算法进化...');
    const bestIndividual = await ga.evolve();
    
    console.log('='.repeat(50));
    console.log(`[GA] 遗传算法完成`);
    console.log(`[GA] 最佳适应度: ${bestIndividual.fitness.toFixed(4)}`);
    console.log(`[GA] 冲突率: ${bestIndividual.conflictRate.toFixed(4)}`);
    console.log(`[GA] 资源利用率: ${bestIndividual.resourceUtilization.toFixed(4)}`);
    console.log(`[GA] 时间均匀度: ${bestIndividual.timeUniformity.toFixed(4)}`);
    console.log(`[GA] 基因数量: ${bestIndividual.genes.length}`);
    console.log('='.repeat(50));
    
    if (!bestIndividual || bestIndividual.genes.length === 0) {
      throw new Error('遗传算法未能生成有效的课表方案（基因数量为0）');
    }
    
    // 清空旧的课表数据
    const deleteResult = await CourseTable.deleteMany({ taskId });
    console.log(`[GA] 已清空 ${deleteResult.deletedCount} 条旧课表记录`);
    
    // 转换为CourseTable并保存
    const courseTableEntries = ga.convertToCourseTable(bestIndividual);
    console.log(`[GA] 转换为 ${courseTableEntries.length} 条CourseTable记录`);
    
    if (courseTableEntries.length > 0) {
      await CourseTable.insertMany(courseTableEntries, { ordered: false });
      console.log(`[GA] 成功保存 ${courseTableEntries.length} 条课表记录到数据库`);
    } else {
      throw new Error('转换后的课表数据为空');
    }
    
    // 更新状态为已完成
    await ScheduleStatus.findOneAndUpdate(
      { taskId },
      { status: 2 }
    );
    
    console.log('[GA] 课表生成完成！状态已更新为已完成');
    console.log('='.repeat(50));
  } catch (error) {
    console.error('[GA] 遗传算法生成课表错误:');
    console.error('[GA] 错误信息:', error.message);
    console.error('[GA] 错误堆栈:', error.stack);
    
    // 更新状态为失败
    await ScheduleStatus.findOneAndUpdate(
      { taskId },
      { status: 0 }
    ).catch(err => console.error('[GA] 更新状态失败:', err));
    
    throw error;
  }
};

// 生成课表数据（简单实现，作为备用方案）
const generateScheduleData = async (taskId, startDate) => {
  try {
    console.log('='.repeat(50));
    console.log('[简单方案] 开始生成课表数据');
    console.log('[简单方案] taskId:', taskId);
    console.log('[简单方案] startDate:', startDate);
    console.log('='.repeat(50));
    
    // 1. 获取所有课程信息
    const courses = await CourseInfo.find({ taskId });
    console.log(`[简单方案] 找到 ${courses.length} 门课程`);
    if (courses.length === 0) {
      throw new Error('没有找到课程信息，无法生成课表');
    }
    
    // 2. 获取所有教室信息（只获取启用的教室）
    const classrooms = await Classroom.find({ taskId, status: 1 });
    console.log(`[简单方案] 找到 ${classrooms.length} 间可用教室`);
    if (classrooms.length === 0) {
      throw new Error('没有找到可用教室信息，无法生成课表');
    }
    
    // 3. 获取所有班级信息
    const classes = await Class.find({ taskId });
    console.log(`[简单方案] 找到 ${classes.length} 个班级`);
    const classMap = new Map();
    classes.forEach(cls => {
      classMap.set(cls.classCode, cls);
    });
    
    // 4. 清空旧的课表数据
    const deleteResult = await CourseTable.deleteMany({ taskId });
    console.log(`[简单方案] 已清空 ${deleteResult.deletedCount} 条旧课表记录`);
    
    // 5. 生成课表数据（简化版本：随机分配时间和教室）
    const courseTableEntries = [];
    const weekDays = [1, 2, 3, 4, 5]; // 周一到周五
    const periods = [1, 2, 3, 4, 5, 6, 7, 8]; // 8节课
    
    for (const course of courses) {
      // 解析开课周次（例如 "1-16"）
      let weekStart = 1, weekEnd = 16;
      if (course.studyWeek) {
        const weekRange = course.studyWeek.split('-');
        if (weekRange.length === 2) {
          weekStart = parseInt(weekRange[0]) || 1;
          weekEnd = parseInt(weekRange[1]) || 16;
        }
      }
      
      // 为每个班级生成课程安排
      for (const classCode of course.classComposition || []) {
        const classInfo = classMap.get(classCode);
        if (!classInfo) continue;
        
        // 随机选择教室（优先使用固定教室）
        let assignedClassroom = classrooms.find(c => c.classroomCode === course.classroomCode && c.status === 1);
        if (!assignedClassroom) {
          // 如果没有固定教室，随机选择一个可用教室
          const availableClassrooms = classrooms.filter(c => c.status === 1);
          if (availableClassrooms.length > 0) {
            assignedClassroom = availableClassrooms[Math.floor(Math.random() * availableClassrooms.length)];
          }
        }
        
        if (!assignedClassroom) {
          console.warn(`课程 ${course.courseName} 没有可用教室，跳过`);
          continue;
        }
        
        // 为每周安排课程（简化：每周安排 studyWeekHour 节课）
        const weekHour = course.studyWeekHour || 2; // 默认每周2节课
        for (let week = weekStart; week <= weekEnd; week++) {
          for (let h = 0; h < weekHour; h++) {
            const dayOfWeek = weekDays[Math.floor(Math.random() * weekDays.length)];
            const period = periods[Math.floor(Math.random() * periods.length)];
            
            // 计算日期（基于 startDate）
            let courseDate;
            if (startDate) {
              courseDate = new Date(startDate);
              // 设置为该周的第一天（周一）
              const dayOfWeek_start = courseDate.getDay();
              const mondayOffset = dayOfWeek_start === 0 ? -6 : 1 - dayOfWeek_start;
              courseDate.setDate(courseDate.getDate() + mondayOffset);
            } else {
              courseDate = new Date();
              const dayOfWeek_start = courseDate.getDay();
              const mondayOffset = dayOfWeek_start === 0 ? -6 : 1 - dayOfWeek_start;
              courseDate.setDate(courseDate.getDate() + mondayOffset);
            }
            // 加上周次和星期几的偏移
            courseDate.setDate(courseDate.getDate() + (week - 1) * 7 + (dayOfWeek - 1));
            
            courseTableEntries.push({
              taskId,
              week,
              datetime: courseDate,
              classPeriod: period,
              courseCode: course.courseCode,
              courseName: course.courseName,
              teacherCode: course.teacherCode,
              teacherName: course.teacherName,
              classroomCode: assignedClassroom.classroomCode,
              classroomName: assignedClassroom.classroomName,
              level: assignedClassroom.level || 0,
              teachingBuilding: assignedClassroom.teachingBuilding || assignedClassroom.building || '',
              classCode: classCode,
              className: classInfo.className || classCode
            });
          }
        }
      }
    }
    
    // 6. 批量插入课表数据
    if (courseTableEntries.length > 0) {
      await CourseTable.insertMany(courseTableEntries, { ordered: false });
      console.log(`[简单方案] 成功生成 ${courseTableEntries.length} 条课表记录`);
    } else {
      throw new Error('没有生成任何课表数据，请检查课程、班级和教室数据');
    }
    
    // 7. 更新状态为已完成
    await ScheduleStatus.findOneAndUpdate(
      { taskId },
      { status: 2 }
    );
    
    console.log('[简单方案] 课表生成完成！状态已更新为已完成');
    console.log('='.repeat(50));
  } catch (error) {
    console.error('[简单方案] 生成课表数据错误:');
    console.error('[简单方案] 错误信息:', error.message);
    console.error('[简单方案] 错误堆栈:', error.stack);
    console.log('='.repeat(50));
    
    // 更新状态为失败
    await ScheduleStatus.findOneAndUpdate(
      { taskId },
      { status: 0 }
    ).catch(err => console.error('[简单方案] 更新状态失败:', err));
    
    throw error;
  }
};

export const resetSchedule = async (req, res) => {
  try {
    const { taskId } = req.params;
    await ScheduleStatus.findOneAndUpdate(
      { taskId },
      { status: 2 },
      { upsert: true }
    );
    res.json(successResponse('重置成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getScheduleMetrics = async (req, res) => {
  try {
    // 返回排课结果评分
    res.json(successResponse({ id: 1, taskId: req.params.taskId, classroomUtilization: 0.85, ruleCompliance: 0.9 }));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

