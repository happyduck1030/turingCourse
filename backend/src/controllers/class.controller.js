import mongoose from 'mongoose';
import Class from '../models/Class.js';
import { successResponse, errorResponse, paginationResponse } from '../utils/response.js';

export const getClassPage = async (req, res) => {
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
    const classes = await Class.find({ taskId: objectIdTaskId }).skip(skip).limit(parseInt(size));
    const total = await Class.countDocuments({ taskId: objectIdTaskId });
    res.json(paginationResponse(classes, total, page, size));
  } catch (error) {
    console.error('获取班级列表失败:', error);
    res.status(500).json(errorResponse(error.message || '获取班级列表失败'));
  }
};

export const getClassPageByCondition = async (req, res) => {
  try {
    let { taskId, page = 1, size = 10, className } = req.query;
    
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
    if (className) query.className = { $regex: className, $options: 'i' };
    const skip = (parseInt(page) - 1) * parseInt(size);
    const classes = await Class.find(query).skip(skip).limit(parseInt(size));
    const total = await Class.countDocuments(query);
    res.json(paginationResponse(classes, total, page, size));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getClassById = async (req, res) => {
  try {
    const classData = await Class.findById(req.params.id);
    res.json(successResponse(classData));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryClasses = async (req, res) => {
  try {
    let { taskId, faculty, campus } = req.query;
    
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
    if (faculty) query.faculty = faculty;
    if (campus) query.campus = campus;
    
    const classes = await Class.find(query);
    res.json(successResponse(classes));
  } catch (error) {
    console.error('查询班级失败:', error);
    res.status(500).json(errorResponse(error.message || '查询班级失败'));
  }
};

export const queryClassByName = async (req, res) => {
  try {
    let { taskId, courseName } = req.query;
    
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
    
    const classes = await Class.find({ taskId: objectIdTaskId, className: { $regex: courseName, $options: 'i' } });
    res.json(successResponse(classes));
  } catch (error) {
    console.error('按名称查询班级失败:', error);
    res.status(500).json(errorResponse(error.message || '按名称查询班级失败'));
  }
};

export const addClass = async (req, res) => {
  try {
    const classData = await Class.create(req.body);
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const updateClass = async (req, res) => {
  try {
    await Class.findByIdAndUpdate(req.body.id, req.body);
    res.json(successResponse('更新成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteAllClasses = async (req, res) => {
  try {
    await Class.deleteMany({ taskId: req.params.task_id });
    res.json(successResponse([]));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const unbindClassroom = async (req, res) => {
  try {
    await Class.findByIdAndUpdate(req.params.id, { classroomCode: '' });
    res.json(successResponse('解绑成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};



