import mongoose from 'mongoose';
import CourseInfo from '../models/CourseInfo.js';
import MergeCourse from '../models/MergeCourse.js';
import { successResponse, errorResponse, paginationResponse } from '../utils/response.js';

export const getCoursePage = async (req, res) => {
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
    const courses = await CourseInfo.find({ taskId: objectIdTaskId }).skip(skip).limit(parseInt(size));
    const total = await CourseInfo.countDocuments({ taskId: objectIdTaskId });
    res.json(paginationResponse(courses, total, page, size));
  } catch (error) {
    console.error('获取课程列表失败:', error);
    res.status(500).json(errorResponse(error.message || '获取课程列表失败'));
  }
};

export const getCoursePageByCondition = async (req, res) => {
  try {
    let { taskId, page = 1, size = 10, courseName } = req.query;
    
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
    if (courseName) query.courseName = { $regex: courseName, $options: 'i' };
    const skip = (parseInt(page) - 1) * parseInt(size);
    const courses = await CourseInfo.find(query).skip(skip).limit(parseInt(size));
    const total = await CourseInfo.countDocuments(query);
    res.json(paginationResponse(courses, total, page, size));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getCourseById = async (req, res) => {
  try {
    const course = await CourseInfo.findById(req.params.id);
    res.json(successResponse(course));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryMerge = async (req, res) => {
  try {
    let { taskId, courseCode } = req.query;
    
    // 如果 taskId 是 "0" 或无效，返回空数组
    if (!taskId || taskId === '0' || taskId === 0) {
      return res.json(successResponse([]));
    }
    
    // 如果 taskId 不是有效的 ObjectId，返回空数组（可能是新任务还没有合班数据）
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      console.warn('无效的 taskId:', taskId);
      return res.json(successResponse([]));
    }
    
    // 确保 taskId 是 ObjectId 类型
    const objectIdTaskId = typeof taskId === 'string' ? new mongoose.Types.ObjectId(taskId) : taskId;
    
    const merge = await MergeCourse.findOne({ taskId: objectIdTaskId, courseCode });
    res.json(successResponse(merge ? [merge] : []));
  } catch (error) {
    console.error('查询合班信息失败:', error);
    res.status(500).json(errorResponse(error.message || '查询合班信息失败'));
  }
};

export const queryByName = async (req, res) => {
  try {
    const { taskId, courseName } = req.query;
    const courses = await CourseInfo.find({ taskId, courseName: { $regex: courseName, $options: 'i' } });
    res.json(successResponse(courses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryFaculty = async (req, res) => {
  try {
    const { taskId } = req.query;
    const faculties = await CourseInfo.distinct('courseFaculty', { taskId });
    res.json(successResponse(faculties));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryCampus = async (req, res) => {
  try {
    const { taskId } = req.query;
    const campuses = await CourseInfo.distinct('courseCampus', { taskId });
    res.json(successResponse(campuses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const queryCourseInfo = async (req, res) => {
  try {
    const { taskId, courseFaculty, courseCampus, courseName } = req.query;
    const query = { taskId, courseFaculty, courseCampus };
    if (courseName) query.courseName = { $regex: courseName, $options: 'i' };
    const courses = await CourseInfo.find(query);
    res.json(successResponse(courses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const addCourse = async (req, res) => {
  try {
    await CourseInfo.create(req.body);
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const updateCourse = async (req, res) => {
  try {
    await CourseInfo.findByIdAndUpdate(req.params.id, req.body);
    res.json(successResponse('更新成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const mergeCourse = async (req, res) => {
  try {
    await MergeCourse.create(req.body);
    res.json(successResponse('合班成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const splitCourse = async (req, res) => {
  try {
    const { taskId, courseCode, classComposition } = req.query;
    await MergeCourse.deleteOne({ taskId, courseCode, classComposition });
    res.json(successResponse('拆分成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteCourse = async (req, res) => {
  try {
    await CourseInfo.findByIdAndDelete(req.params.id);
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteAllCourses = async (req, res) => {
  try {
    await CourseInfo.deleteMany({ taskId: req.params.task_id });
    res.json(successResponse([]));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const unbindClassroom = async (req, res) => {
  try {
    await CourseInfo.findByIdAndUpdate(req.params.id, { classroomCode: '' });
    res.json(successResponse('解绑成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const unbindClass = async (req, res) => {
  try {
    const { classCode } = req.query;
    const course = await CourseInfo.findById(req.params.id);
    if (course) {
      course.classComposition = course.classComposition.filter(c => c !== classCode);
      await course.save();
    }
    res.json(successResponse('解绑成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};



