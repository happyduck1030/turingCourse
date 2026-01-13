import express from 'express';
import * as classController from '../controllers/class.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/page', classController.getClassPage);
router.get('/page/condition', classController.getClassPageByCondition);
router.get('/detail/:id', classController.getClassById);
router.get('/query', classController.queryClasses);
router.get('/queryInfoByName', classController.queryClassByName);
router.post('/add', classController.addClass);
router.put('/', classController.updateClass);
router.delete('/:id', classController.deleteClass);
router.delete('/deleteAll/:task_id', classController.deleteAllClasses);
router.delete('/close/:id', classController.unbindClassroom);

export default router;



