import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import * as fileController from '../controllers/file.controller.js';
import { authenticate } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 确保uploads目录存在
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('已创建uploads目录:', uploadDir);
}

// 配置multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

const router = express.Router();

// 下载模板（不需要认证，因为用户未登录时也需要下载）
router.get('/class', fileController.downloadClassTemplate);
router.get('/classroom', fileController.downloadClassroomTemplate);
router.get('/course', fileController.downloadCourseTemplate);
router.get('/teacher', fileController.downloadTeacherTemplate);
router.get('/student', fileController.downloadStudentTemplate);
router.get('/un-course', fileController.downloadUnscheduledTemplate);
router.get('/pre-course', fileController.downloadPreCourseTemplate);

// 上传文件 - 使用single或fields
router.post('/class', authenticate, upload.single('classFile'), fileController.uploadClass);
router.post('/classroom', authenticate, upload.single('classroomFile'), fileController.uploadClassroom);
router.post('/course', authenticate, upload.single('courseFile'), fileController.uploadCourse);
router.post('/teacher', authenticate, upload.single('file'), fileController.uploadTeacher);
router.post('/stu', authenticate, upload.single('file'), fileController.uploadStudent);
router.post('/avatar', authenticate, upload.single('file'), fileController.uploadAvatar);

export default router;

