import express from 'express';
import * as studentController from '../controllers/student.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// 学生登录
router.post('/login', studentController.login);

// 获取学生信息（需要认证）
router.get('/info', authenticate, studentController.getStudentInfo);

// 更新学生信息（需要认证）
router.put('/update/info', authenticate, studentController.updateStudentInfo);

// 登出（需要认证）
router.post('/logout', authenticate, studentController.logout);

// 重置密码
router.put('/password/reset', studentController.resetPassword);

export default router;



