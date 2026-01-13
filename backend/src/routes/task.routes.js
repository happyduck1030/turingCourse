import express from 'express';
import * as taskController from '../controllers/task.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// 所有路由都需要认证
router.use(authenticate);

router.post('/create', taskController.createTask);
router.post('/copy/:task_id', taskController.copyTask);
router.put('/page', taskController.getTaskPage);
router.put('/status/:task_id', taskController.updateTaskStatus);
router.put('/publish/:task_id', taskController.publishTask);
router.delete('/delete/:task_id', taskController.deleteTask);

export default router;



