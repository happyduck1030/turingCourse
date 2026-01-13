import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import * as ruleController from '../controllers/rule.controller.js';
import { authenticate } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const router = express.Router();

router.post('/unscheduled/class', ruleController.addUnscheduledClass);
router.delete('/unscheduled/class', ruleController.deleteUnscheduledClass);
router.get('/unscheduled/class/:taskId', ruleController.getUnscheduledClass);

router.post('/unscheduled/teacher', ruleController.addUnscheduledTeacher);
router.delete('/unscheduled/teacher', ruleController.deleteUnscheduledTeacher);
router.get('/unscheduled/teacher/:taskId', ruleController.getUnscheduledTeacher);

router.post('/unscheduled/course', ruleController.addUnscheduledCourse);
router.delete('/unscheduled/course', ruleController.deleteUnscheduledCourse);
router.get('/unscheduled/course/:taskId', ruleController.getUnscheduledCourse);

router.post('/unscheduled/excel/:taskId', authenticate, upload.single('file'), ruleController.uploadUnscheduledExcel);

router.put('/continue', ruleController.updateContinueSetting);
router.get('/continue/:taskId', ruleController.getContinueSetting);

router.post('/pre-course', ruleController.addPreCourse);
router.delete('/pre-course', ruleController.deletePreCourse);
router.get('/pre-course/:taskId', ruleController.getPreCourse);
router.delete('/pre-course/:taskId', ruleController.clearPreCourse);

router.post('/pre-course/excel/:taskId', authenticate, upload.single('file'), ruleController.uploadPreCourseExcel);
router.get('/pre-course/excel/:taskId', authenticate, ruleController.downloadPreCourseExcel);

router.get('/priority/:taskId', ruleController.getPriority);
router.put('/priority', ruleController.updatePriority);

router.get('/:taskId', ruleController.getRules);
router.delete('/:taskId', ruleController.deleteRule);

router.post('/generate/:taskId', ruleController.generateSchedule);
router.post('/reset/:taskId', ruleController.resetSchedule);
router.get('/metrics/:taskId', ruleController.getScheduleMetrics);

export default router;
