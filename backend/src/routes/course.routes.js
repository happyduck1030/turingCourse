import express from 'express';
import * as courseController from '../controllers/course.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/page', courseController.getCoursePage);
router.get('/page/condition', courseController.getCoursePageByCondition);
router.get('/:id', courseController.getCourseById);
router.get('/queryMerge', courseController.queryMerge);
router.get('/queryInfoByName', courseController.queryByName);
router.get('/queryCourseFaculty', courseController.queryFaculty);
router.get('/queryCourseCampus', courseController.queryCampus);
router.get('/query/courseInfo', courseController.queryCourseInfo);
router.post('/add', courseController.addCourse);
router.put('/update/:id', courseController.updateCourse);
router.post('/merge', courseController.mergeCourse);
router.delete('/split', courseController.splitCourse);
router.delete('/:id', courseController.deleteCourse);
router.delete('/deleteAll/:task_id', courseController.deleteAllCourses);
router.delete('/close/classroom/:id', courseController.unbindClassroom);
router.delete('/close/class/:id', courseController.unbindClass);

export default router;



