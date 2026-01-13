import mongoose from 'mongoose';
import Classroom from '../models/Classroom.js';
import Class from '../models/Class.js';
import { successResponse, errorResponse, paginationResponse } from '../utils/response.js';

export const getClassroomPage = async (req, res) => {
  try {
    let { taskId, page = 1, size = 10 } = req.query;
    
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
    
    const skip = (parseInt(page) - 1) * parseInt(size);
    const classrooms = await Classroom.find({ taskId: objectIdTaskId }).skip(skip).limit(parseInt(size));
    const total = await Classroom.countDocuments({ taskId: objectIdTaskId });
    res.json(paginationResponse(classrooms, total, page, size));
  } catch (error) {
    console.error('获取教室列表失败:', error);
    res.status(500).json(errorResponse(error.message || '获取教室列表失败'));
  }
};

export const getClassroomPageByCondition = async (req, res) => {
  try {
    let { taskId, page = 1, size = 10, classroomName } = req.query;
    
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
    const query = { taskId: objectIdTaskId };
    if (classroomName) query.classroomName = { $regex: classroomName, $options: 'i' };
    const skip = (parseInt(page) - 1) * parseInt(size);
    const classrooms = await Classroom.find(query).skip(skip).limit(parseInt(size));
    const total = await Classroom.countDocuments(query);
    res.json(paginationResponse(classrooms, total, page, size));
  } catch (error) {
    console.error('按条件获取教室列表失败:', error);
    res.status(500).json(errorResponse(error.message || '按条件获取教室列表失败'));
  }
};

export const getClassroomById = async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id);
    res.json(successResponse(classroom));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryClassroomType = async (req, res) => {
  try {
    const { taskId } = req.query;
    const types = await Classroom.distinct('classroomType', { taskId });
    res.json(successResponse(types));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryCampus = async (req, res) => {
  try {
    const { taskId } = req.query;
    const campuses = await Classroom.distinct('campus', { taskId });
    res.json(successResponse(campuses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryClassroom = async (req, res) => {
  try {
    const { taskId, campus, classroomType, classroomName, page = 1, size = 10 } = req.query;
    const query = { taskId, campus, classroomType };
    if (classroomName) query.classroomName = { $regex: classroomName, $options: 'i' };
    const skip = (parseInt(page) - 1) * parseInt(size);
    const classrooms = await Classroom.find(query).skip(skip).limit(parseInt(size));
    const total = await Classroom.countDocuments(query);
    res.json(paginationResponse(classrooms, total, page, size));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const addClassroom = async (req, res) => {
  try {
    await Classroom.create(req.body);
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const updateClassroom = async (req, res) => {
  try {
    await Classroom.findByIdAndUpdate(req.body.id, req.body);
    res.json(successResponse('更新成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const bindClass = async (req, res) => {
  try {
    let { taskId, classroomCode, classCode } = req.query;
    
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
    
    await Class.updateOne({ taskId: objectIdTaskId, classCode }, { classroomCode });
    res.json(successResponse('绑定成功'));
  } catch (error) {
    console.error('绑定班级到教室失败:', error);
    res.status(500).json(errorResponse(error.message || '绑定班级到教室失败'));
  }
};

export const bindCourse = async (req, res) => {
  try {
    let { taskId, classroomCode, courseCode } = req.query;
    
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
    
    // 更新课程信息的 classroomCode 字段
    const CourseInfo = (await import('../models/CourseInfo.js')).default;
    await CourseInfo.updateMany(
      { taskId: objectIdTaskId, courseCode },
      { classroomCode }
    );
    
    res.json(successResponse('绑定成功'));
  } catch (error) {
    console.error('绑定课程到教室失败:', error);
    res.status(500).json(errorResponse(error.message || '绑定课程到教室失败'));
  }
};

export const deleteClassroom = async (req, res) => {
  try {
    await Classroom.findByIdAndDelete(req.params.id);
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteAllClassrooms = async (req, res) => {
  try {
    await Classroom.deleteMany({ taskId: req.params.task_id });
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};



