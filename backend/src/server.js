import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import userRoutes from './routes/user.routes.js';
import taskRoutes from './routes/task.routes.js';
import classRoutes from './routes/class.routes.js';
import classroomRoutes from './routes/classroom.routes.js';
import courseRoutes from './routes/course.routes.js';
import ruleRoutes from './routes/rule.routes.js';
import scheduleRoutes from './routes/schedule.routes.js';
import fileRoutes from './routes/file.routes.js';
import adjustRoutes from './routes/adjust.routes.js';
import schoolRoutes from './routes/school.routes.js';
import studentRoutes from './routes/student.routes.js';
import teacherRoutes from './routes/teacher.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 18080;

// 连接数据库
connectDB();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（用于上传的文件）
app.use('/uploads', express.static('uploads'));

// 路由
app.use('/user', userRoutes);
app.use('/scheduling-task', taskRoutes);
app.use('/class', classRoutes);
app.use('/classroom', classroomRoutes);
app.use('/course_info', courseRoutes);
app.use('/rule', ruleRoutes);
app.use('/course-table', scheduleRoutes);
app.use('/upload_file', fileRoutes);
app.use('/download_file', fileRoutes);
app.use('/adjust-course', adjustRoutes);
app.use('/school', schoolRoutes);
app.use('/stu', studentRoutes);
app.use('/teacher', teacherRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '服务器运行正常' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: null
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('错误:', err);
  res.status(500).json({
    code: 500,
    message: err.message || '服务器内部错误',
    data: null
  });
});

app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});

