import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// 用户注册
router.post('/register', userController.register);

// 用户登录
router.post('/login', userController.login);

// 获取用户信息（需要认证）
router.get('/info', authenticate, userController.getUserInfo);

// 更新用户信息（需要认证）
router.put('/update/adminInfo', authenticate, userController.updateUserInfo);

// 登出（需要认证）
router.put('/logout', authenticate, userController.logout);

// 发送验证码
router.get('/verify/code', userController.sendVerificationCode);

// 重置密码
router.put('/password/reset', userController.resetPassword);

// 注销账号（需要认证）
router.delete('/delete', authenticate, userController.deleteAccount);

export default router;



