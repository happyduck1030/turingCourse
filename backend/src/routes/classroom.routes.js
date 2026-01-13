import express from 'express';
import * as classroomController from '../controllers/classroom.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/page', classroomController.getClassroomPage);
router.get('/page/condition', classroomController.getClassroomPageByCondition);
router.get('/:id', classroomController.getClassroomById);
router.get('/queryClassroomType', classroomController.queryClassroomType);
router.get('/queryCampus', classroomController.queryCampus);
router.get('/bind/queryClassroom', classroomController.queryClassroom);
router.post('/', classroomController.addClassroom);
router.put('/', classroomController.updateClassroom);
router.put('/bind/class', classroomController.bindClass);
router.put('/bind/course', classroomController.bindCourse);
router.delete('/:id', classroomController.deleteClassroom);
router.delete('/deleteAll/:task_id', classroomController.deleteAllClassrooms);

export default router;



