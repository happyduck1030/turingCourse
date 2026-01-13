import SchedulingTask from '../models/SchedulingTask.js';
import { successResponse, errorResponse, paginationResponse } from '../utils/response.js';
import mongoose from 'mongoose';

// 创建任务
export const createTask = async (req, res) => {
  try {
    const { taskName, taskDesc } = req.body;
    const userId = req.user.userId;
    const username = req.user.account || '';

    const task = await SchedulingTask.create({
      taskName,
      taskDesc: taskDesc || '',
      userId,
      username,
      status: '未开始'
    });

    res.json(successResponse(task._id.toString(), '创建成功'));
  } catch (error) {
    console.error('创建任务错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 复制任务
export const copyTask = async (req, res) => {
  try {
    const { task_id } = req.params;
    const oldTask = await SchedulingTask.findById(task_id);
    
    if (!oldTask) {
      return res.status(404).json(errorResponse('任务不存在', 404));
    }

    const newTask = await SchedulingTask.create({
      taskName: oldTask.taskName + ' (副本)',
      taskDesc: oldTask.taskDesc,
      userId: req.user.userId,
      username: req.user.account || '',
      status: '未开始'
    });

    res.json(successResponse('复制成功'));
  } catch (error) {
    console.error('复制任务错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 获取任务列表
export const getTaskPage = async (req, res) => {
  try {
    const { page = 1, size = 10, taskName } = req.query;
    const userId = req.user.userId;
    
    const query = { userId };
    if (taskName) {
      query.taskName = { $regex: taskName, $options: 'i' };
    }

    const skip = (parseInt(page) - 1) * parseInt(size);
    const tasks = await SchedulingTask.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(size));
    
    const total = await SchedulingTask.countDocuments(query);

    const rows = tasks.map(task => ({
      id: task._id,
      taskName: task.taskName,
      taskDesc: task.taskDesc,
      status: task.status,
      username: task.username,
      createTime: task.createdAt,
      lastTime: task.updatedAt
    }));

    res.json(paginationResponse(rows, total, page, size));
  } catch (error) {
    console.error('获取任务列表错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 更新任务状态
export const updateTaskStatus = async (req, res) => {
  try {
    const { task_id } = req.params;
    const { status } = req.query;

    await SchedulingTask.findByIdAndUpdate(task_id, { status });
    res.json(successResponse('更新成功'));
  } catch (error) {
    console.error('更新任务状态错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 发布任务
export const publishTask = async (req, res) => {
  try {
    const { task_id } = req.params;
    const { schoolCode, type } = req.query;

    await SchedulingTask.findByIdAndUpdate(task_id, {
      schoolCode,
      publishType: parseInt(type) || 0,
      status: '已发布'
    });
    
    res.json(successResponse('发布成功'));
  } catch (error) {
    console.error('发布任务错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 删除任务
export const deleteTask = async (req, res) => {
  try {
    const { task_id } = req.params;
    await SchedulingTask.findByIdAndDelete(task_id);
    res.json(successResponse('删除成功'));
  } catch (error) {
    console.error('删除任务错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};



