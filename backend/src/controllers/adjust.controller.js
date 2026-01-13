import AdjustCourse from '../models/AdjustCourse.js';
import { successResponse, errorResponse } from '../utils/response.js';

export const addAdjustCourse = async (req, res) => {
  try {
    await AdjustCourse.create(req.body);
    res.json(successResponse('添加成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const getAdjustCourseList = async (req, res) => {
  try {
    const courses = await AdjustCourse.find({ taskId: req.params.taskId });
    res.json(successResponse(courses));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const updateAdjustCourse = async (req, res) => {
  try {
    await AdjustCourse.findByIdAndUpdate(req.params.id, req.body);
    res.json(successResponse('更新成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const deleteAdjustCourse = async (req, res) => {
  try {
    await AdjustCourse.findByIdAndDelete(req.params.id);
    res.json(successResponse('删除成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const toggleAdjustCourseStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await AdjustCourse.findByIdAndUpdate(req.params.taskId, { status });
    res.json(successResponse('更新成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

export const generateAdjustedSchedule = async (req, res) => {
  try {
    // 生成调课后的课表
    res.json(successResponse('生成成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};



