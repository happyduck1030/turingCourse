import express from 'express';
import * as teacherController from '../controllers/teacher.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// 教师登录
router.post('/login', teacherController.login);

// 获取教师信息（需要认证）
router.get('/info', authenticate, teacherController.getTeacherInfo);

// 更新教师信息（需要认证）
router.put('/update/info', authenticate, teacherController.updateTeacherInfo);

// 登出（需要认证）
router.put('/logout', authenticate, teacherController.logout);

// 重置密码
router.put('/password/reset', teacherController.resetPassword);

export default router;



