import express from 'express';
import * as adjustController from '../controllers/adjust.controller.js';

const router = express.Router();

router.post('/', adjustController.addAdjustCourse);
router.get('/:taskId', adjustController.getAdjustCourseList);
router.put('/:id', adjustController.updateAdjustCourse);
router.delete('/:id', adjustController.deleteAdjustCourse);
router.put('/status/:taskId', adjustController.toggleAdjustCourseStatus);
router.post('/generate/:taskId', adjustController.generateAdjustedSchedule);

export default router;



