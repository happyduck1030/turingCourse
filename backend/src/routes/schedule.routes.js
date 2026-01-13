import express from 'express';
import * as scheduleController from '../controllers/schedule.controller.js';

const router = express.Router();

router.get('/status/:taskId', scheduleController.getScheduleStatus);
router.get('/excel/:taskId', scheduleController.downloadScheduleExcel);
router.post('/class', scheduleController.getClassSchedule);
router.post('/teacher', scheduleController.getTeacherSchedule);
router.put('/adjust', scheduleController.adjustSchedule);

export default router;



