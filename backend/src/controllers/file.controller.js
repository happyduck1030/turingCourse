import { successResponse, errorResponse } from '../utils/response.js';
import {
  createClassTemplate,
  createClassroomTemplate,
  createCourseTemplate,
  createPreCourseTemplate,
  createUnscheduledTemplate,
  parseClassExcel,
  parseClassroomExcel,
  parseCourseExcel,
  parseCourseTableExcel
} from '../services/excelService.js';
import Class from '../models/Class.js';
import Classroom from '../models/Classroom.js';
import CourseInfo from '../models/CourseInfo.js';
import XLSX from 'xlsx';

// 辅助函数：设置文件名响应头（支持中文）
const setFilenameHeader = (res, filename) => {
  // 使用RFC 5987编码，支持中文文件名
  const encodedFilename = encodeURIComponent(filename);
  res.setHeader('Content-Disposition', `attachment; filename="${encodedFilename}"; filename*=UTF-8''${encodedFilename}`);
};

// 下载班级模板
export const downloadClassTemplate = async (req, res) => {
  try {
    const buffer = await createClassTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '班级信息模板.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('下载模板错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 下载教室模板
export const downloadClassroomTemplate = async (req, res) => {
  try {
    console.log('开始创建教室模板...');
    const buffer = await createClassroomTemplate();
    console.log('教室模板创建成功，buffer大小:', buffer.length);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '教室信息模板.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('下载教室模板错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json(errorResponse(error.message || '下载模板失败'));
  }
};

// 下载课程模板
export const downloadCourseTemplate = async (req, res) => {
  try {
    const buffer = await createCourseTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '任课信息模板.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('下载模板错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 下载教师模板（占位）
export const downloadTeacherTemplate = async (req, res) => {
  try {
    const buffer = await createClassroomTemplate(); // 使用类似的模板
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '教师信息模板.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 下载学生模板（占位）
export const downloadStudentTemplate = async (req, res) => {
  try {
    const buffer = await createClassTemplate(); // 使用类似的模板
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '学生信息模板.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 下载不排课模板
export const downloadUnscheduledTemplate = async (req, res) => {
  try {
    const buffer = await createUnscheduledTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '不排课时间模板.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 下载预排课模板
export const downloadPreCourseTemplate = async (req, res) => {
  try {
    const buffer = await createPreCourseTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    setFilenameHeader(res, '预排课模板.xlsx');
    res.send(buffer);
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

// 上传班级信息
export const uploadClass = async (req, res) => {
  try {
    const taskId = req.body.taskId || req.query.taskId; // 支持body和query两种方式
    const file = req.file;
    
    if (!file) {
      return res.status(400).json(errorResponse('请上传文件', 400));
    }
    
    if (!taskId) {
      return res.status(400).json(errorResponse('请提供taskId', 400));
    }

    console.log('上传班级信息，taskId:', taskId, '文件:', file.originalname);
    console.log('文件路径:', file.path);
    
    // 解析Excel - 班级信息模板第1行是说明，第2行是表头
    // 使用range参数指定从第2行开始读取（第2行作为表头）
    const workbook = XLSX.readFile(file.path);
    const worksheet = workbook.Sheets['班级信息'];
    
    if (!worksheet) {
      return res.status(400).json(errorResponse(`找不到工作表: 班级信息`, 400));
    }
    
    // 获取原始范围
    const originalRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:Z1000');
    // 修改起始行为第2行（索引1，因为索引从0开始）
    originalRange.s.r = 1;
    
    const sheets = {};
    sheets['班级信息'] = XLSX.utils.sheet_to_json(worksheet, { 
      range: originalRange,
      defval: '',
      raw: false
    });
    
    console.log('Excel工作表名称: 班级信息');
    console.log('解析出的原始数据行数:', sheets['班级信息'].length);
    if (sheets['班级信息'].length > 0) {
      console.log('第一条解析数据示例:', sheets['班级信息'][0]);
      console.log('所有字段:', Object.keys(sheets['班级信息'][0]));
    }
    
    const classes = parseClassExcel(sheets);
    console.log('解析出的班级数量:', classes.length);
    
    if (classes.length === 0) {
      return res.status(400).json(errorResponse('未解析到有效数据，请检查Excel文件格式是否正确（需包含"班级编号"和"班级名称"列）', 400));
    }
    
    console.log('准备插入的班级文档数量:', classes.length);
    // 批量插入
    const classDocs = classes.map(cls => ({ ...cls, taskId }));
    const result = await Class.insertMany(classDocs, { ordered: false });
    
    console.log('成功插入班级数量:', result.length);
    res.json(successResponse(result.length, '上传成功'));
  } catch (error) {
    console.error('上传班级信息错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json(errorResponse(error.message || '上传失败'));
  }
};

// 上传教室信息
export const uploadClassroom = async (req, res) => {
  try {
    const taskId = req.body.taskId || req.query.taskId; // 支持body和query两种方式
    const file = req.file;
    
    if (!file) {
      return res.status(400).json(errorResponse('请上传文件', 400));
    }
    
    if (!taskId) {
      return res.status(400).json(errorResponse('请提供taskId', 400));
    }

    console.log('上传教室信息，taskId:', taskId, '文件:', file.originalname);
    console.log('文件路径:', file.path);
    
    // 解析Excel - 教室信息模板第1行是说明，第2行是表头
    // 使用range参数指定从第2行开始读取（第2行作为表头）
    const workbook = XLSX.readFile(file.path);
    const worksheet = workbook.Sheets['教室信息'];
    
    // 获取原始范围
    const originalRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:Z1000');
    // 修改起始行为第2行（索引1，因为索引从0开始）
    originalRange.s.r = 1;
    
    const sheets = {};
    sheets['教室信息'] = XLSX.utils.sheet_to_json(worksheet, { 
      range: originalRange,
      defval: '',
      raw: false
    });
    
    console.log('Excel工作表名称:', Object.keys(sheets));
    
    // 检查工作表内容
    if (sheets['教室信息']) {
      console.log('教室信息工作表行数:', sheets['教室信息'].length);
      if (sheets['教室信息'].length > 0) {
        console.log('第一行数据示例:', sheets['教室信息'][0]);
        console.log('第一行所有字段:', Object.keys(sheets['教室信息'][0]));
      }
    }
    
    const classrooms = parseClassroomExcel(sheets);
    console.log('解析出的教室数量:', classrooms.length);
    
    if (classrooms.length === 0) {
      return res.status(400).json(errorResponse('未解析到有效数据，请检查Excel文件格式是否正确（需包含"教室编号"和"教室名称"列）', 400));
    }
    
    console.log('解析出的第一条教室数据:', classrooms[0]);
    
    // 先删除该任务下的旧数据（如果需要）
    // await Classroom.deleteMany({ taskId });
    
    // Mongoose 会自动将字符串转换为 ObjectId
    const classroomDocs = classrooms.map(cls => ({ ...cls, taskId }));
    console.log('准备插入的文档数量:', classroomDocs.length);
    console.log('第一条文档示例:', JSON.stringify(classroomDocs[0], null, 2));
    
    const result = await Classroom.insertMany(classroomDocs, { ordered: false });
    
    console.log('成功插入教室数量:', result.length);
    res.json(successResponse(result.length, '上传成功'));
  } catch (error) {
    console.error('上传教室信息错误:', error);
    console.error('错误堆栈:', error.stack);
    
    // 处理MongoDB重复键错误
    if (error.code === 11000) {
      return res.status(400).json(errorResponse('数据重复，某些教室编号已存在', 400));
    }
    
    res.status(500).json(errorResponse(error.message || '上传失败'));
  }
};

// 上传任课信息
export const uploadCourse = async (req, res) => {
  try {
    const taskId = req.body.taskId || req.query.taskId; // 支持body和query两种方式
    const file = req.file;
    
    if (!file) {
      return res.status(400).json(errorResponse('请上传文件', 400));
    }
    
    if (!taskId) {
      return res.status(400).json(errorResponse('请提供taskId', 400));
    }

    console.log('上传任课信息，taskId:', taskId, '文件:', file.originalname);
    console.log('文件路径:', file.path);
    
    // 解析Excel - 任课信息模板第1行是说明，第2行是表头
    // 使用range参数指定从第2行开始读取（第2行作为表头）
    let workbook;
    try {
      // 使用默认选项读取，忽略 "Bad uncompressed size" 警告（这些通常是xlsx库的已知问题，不影响功能）
      workbook = XLSX.readFile(file.path, { 
        type: 'file'
      });
    } catch (error) {
      console.error('读取Excel文件错误:', error);
      return res.status(400).json(errorResponse(`读取Excel文件失败: ${error.message}。请确保文件是有效的Excel格式（.xlsx或.xls）`, 400));
    }
    
    // 列出所有工作表名称，用于错误提示
    const sheetNames = workbook.SheetNames || [];
    console.log('Excel文件中的所有工作表:', sheetNames);
    
    // 支持两种工作表名称："任课信息" 和 "课程表"
    let worksheet = workbook.Sheets['任课信息'];
    let sheetName = '任课信息';
    let skipFirstRow = true; // 任课信息模板第1行是说明，需要跳过
    
    if (!worksheet) {
      worksheet = workbook.Sheets['课程表'];
      sheetName = '课程表';
      skipFirstRow = false; // 课程表模板第1行就是表头，不需要跳过
    }
    
    if (!worksheet) {
      const availableSheets = sheetNames.length > 0 
        ? `可用工作表: ${sheetNames.join(', ')}` 
        : '文件中没有找到任何工作表';
      return res.status(400).json(errorResponse(`找不到工作表"任课信息"或"课程表"。${availableSheets}。请确保Excel文件的工作表名称是"任课信息"或"课程表"。`, 400));
    }
    
    // 解析Excel数据
    const sheets = {};
    if (skipFirstRow) {
      // 任课信息模板：第1行是说明，第2行是表头
      const originalRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1:Z1000');
      originalRange.s.r = 1; // 从第2行开始（索引1）
      sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, { 
        range: originalRange,
        defval: '',
        raw: false
      });
    } else {
      // 课程表模板：第1行就是表头
      sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, { 
        defval: '',
        raw: false
      });
    }
    
    console.log(`Excel工作表名称: ${sheetName}`);
    console.log('解析出的原始数据行数:', sheets[sheetName].length);
    if (sheets[sheetName].length > 0) {
      console.log('第一条解析数据示例:', sheets[sheetName][0]);
      console.log('所有字段:', Object.keys(sheets[sheetName][0]));
    }
    
    // 根据工作表类型选择解析函数
    const courses = sheetName === '课程表' 
      ? parseCourseTableExcel(sheets) 
      : parseCourseExcel(sheets);
    console.log('解析出的课程数量:', courses.length);
    
    if (courses.length === 0) {
      return res.status(400).json(errorResponse('未解析到有效数据，请检查Excel文件格式是否正确（需包含"课程编号"和"课程名称"列）', 400));
    }
    
    console.log('准备插入的课程文档数量:', courses.length);
    const courseDocs = courses.map(course => ({ ...course, taskId }));
    const result = await CourseInfo.insertMany(courseDocs, { ordered: false });
    
    console.log('成功插入课程数量:', result.length);
    res.json(successResponse(result.length, '上传成功'));
  } catch (error) {
    console.error('上传任课信息错误:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json(errorResponse(error.message || '上传失败'));
  }
};

// 上传教师信息（占位）
export const uploadTeacher = async (req, res) => {
  res.json(successResponse([], '上传成功'));
};

// 上传学生信息（占位）
export const uploadStudent = async (req, res) => {
  res.json(successResponse([], '上传成功'));
};

// 上传头像
export const uploadAvatar = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json(errorResponse('请上传文件', 400));
    }
    
    const avatarUrl = `/uploads/${file.filename}`;
    res.json(successResponse(avatarUrl, '上传成功'));
  } catch (error) {
    res.status(500).json(errorResponse(error.message));
  }
};

