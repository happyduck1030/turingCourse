import XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 解析Excel文件
export const parseExcel = (filePath, options = {}) => {
  const workbook = XLSX.readFile(filePath);
  const sheets = {};
  
  workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    // 构建解析选项
    const sheetOptions = {
      defval: '', // 默认值为空字符串
      raw: false, // 自动转换数据类型
      ...options // 覆盖默认选项
    };
    
    sheets[sheetName] = XLSX.utils.sheet_to_json(worksheet, sheetOptions);
  });
  
  return sheets;
};

// 创建Excel文件
export const createExcel = async (data, headers, sheetName = 'Sheet1') => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  // 添加表头
  worksheet.addRow(headers);
  
  // 添加数据
  data.forEach(row => {
    worksheet.addRow(row);
  });

  // 设置表头样式
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // 自动调整列宽
  worksheet.columns.forEach(column => {
    let maxLength = 0;
    column.eachCell({ includeEmpty: true }, (cell) => {
      const columnLength = cell.value ? cell.value.toString().length : 10;
      if (columnLength > maxLength) {
        maxLength = columnLength;
      }
    });
    column.width = maxLength < 10 ? 10 : maxLength + 2;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// 创建班级信息模板
export const createClassTemplate = async () => {
  const headers = ['班级编号', '班级名称', '学生人数', '院系', '专业', '专业代码', '校区', '固定教室'];
  const instructions = [
    { A1: '如需作为导入数据,请勿删除此行:' },
    { A3: '1、请在sheet页填写"班级信息"。' },
    { A4: '2、必填项:班级编号、班级名称、学生人数,院系、专业、专业代码、校区。' },
    { A5: '3、可选填项:固定教室(填写教室编号,不填则无固定教室)。' },
    { A6: '4、以下为示例数据,导入前请删除。' }
  ];
  
  const data = [];
  return await createExcel(data, headers, '班级信息');
};

// 创建教室信息模板
export const createClassroomTemplate = async () => {
  const headers = ['教室编号', '教室名称', '校区', '教学楼', '所在楼层', '教室类型', '容纳最大学生数', '是否启用'];
  return await createExcel([], headers, '教室信息');
};

// 创建任课信息模板
export const createCourseTemplate = async () => {
  const headers = [
    '课程编号', '课程名称', '教师工号', '教师名称', '课程类型', '课程性质',
    '开课校区', '开课院系', '总学时', '开课周次', '周学时', '连排节次',
    '指定教室类型', '指定教室', '教学班组成'
  ];
  return await createExcel([], headers, '任课信息');
};

// 创建预排课模板
export const createPreCourseTemplate = async () => {
  const headers = ['课程编号', '课程名', '排课周次', '排课星期', '排课节次'];
  return await createExcel([], headers, '预排课');
};

// 创建不排课时间模板
export const createUnscheduledTemplate = async () => {
  const headers = ['教师工号', '教师名', '不排课周次', '不排课星期', '不排课节次'];
  return await createExcel([], headers, '教师不排课');
};

// 解析班级信息Excel
export const parseClassExcel = (sheets) => {
  const sheetName = '班级信息';
  if (!sheets[sheetName]) {
    throw new Error(`找不到工作表: ${sheetName}`);
  }
  
  const rows = sheets[sheetName];
  const classes = [];
  
  console.log(`开始解析班级信息，总行数: ${rows.length}`);
  
  rows.forEach((row, index) => {
    // 跳过空行或缺少必要字段的行
    const classCodeRaw = row['班级编号'];
    const classNameRaw = row['班级名称'];
    
    if (!classCodeRaw || !classNameRaw) {
      console.log(`跳过第 ${index + 1} 行（缺少班级编号或班级名称）`);
      return;
    }
    
    const classCode = classCodeRaw.toString().trim();
    const className = classNameRaw.toString().trim();
    const classNumber = parseInt(row['班级人数']) || parseInt(row['学生人数']) || 0; // 支持两种字段名
    const faculty = row['院系']?.toString().trim() || '';
    const major = row['专业']?.toString().trim() || '';
    const majorCode = row['专业代码']?.toString().trim() || '';
    const campus = row['校区']?.toString().trim() || '';
    // 支持 "固定教室编号" 和 "固定教室" 两种字段名
    const classroomCode = (row['固定教室编号'] || row['固定教室'])?.toString().trim() || '';
    
    console.log(`解析第 ${index + 1} 行:`, {
      classCode, className, classNumber, faculty, major, majorCode, campus, classroomCode
    });
    
    classes.push({
      classCode,
      className,
      classNumber,
      faculty,
      major,
      majorCode,
      campus,
      classroomCode
    });
  });
  
  console.log(`解析完成，有效班级数量: ${classes.length}`);
  return classes;
};

// 解析教室信息Excel
export const parseClassroomExcel = (sheets) => {
  const sheetName = '教室信息';
  if (!sheets[sheetName]) {
    throw new Error(`找不到工作表: ${sheetName}`);
  }
  
  const rows = sheets[sheetName];
  const classrooms = [];
  
  console.log(`开始解析教室信息，总行数: ${rows.length}`);
  
  // 查找真正的表头行
  // xlsx库会把第一行作为表头，但如果前几行是说明，真正的表头应该在第6行左右
  // 真正的表头行：字段键名直接是"教室编号"、"教室名称"等（不是__EMPTY等）
  let headerRowIndex = -1;
  
  // 先检查是否有字段键名直接是"教室编号"的行（这是真正的表头）
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    const row = rows[i];
    const keys = Object.keys(row);
    // 检查字段键名是否直接包含表头字段（不是__EMPTY等占位符）
    const hasHeader = keys.includes('教室编号') && keys.includes('教室名称');
    if (hasHeader && !keys.some(k => k.startsWith('__EMPTY'))) {
      headerRowIndex = i;
      console.log(`找到表头行（字段键匹配）: 第 ${i + 1} 行, 字段: ${keys.slice(0, 5).join(', ')}...`);
      break;
    }
  }
  
  // 如果没找到，尝试查找字段值是"教室编号"的行（说明行），然后跳过几行找到真正的表头
  // 通常说明行在第1-5行，真正的表头在第6行
  if (headerRowIndex === -1) {
    for (let i = 0; i < Math.min(10, rows.length); i++) {
      const row = rows[i];
      const values = Object.values(row);
      // 检查是否有值等于"教室编号"
      if (values.includes('教室编号')) {
        // 通常真正的表头在说明行之后的第5行（即索引i+5，但通常说明在第1行，表头在第6行，即索引5）
        // 这里我们假设说明行后第5行是表头，或者直接尝试第6行（索引5）
        const possibleHeaderIndex = Math.max(i + 5, 5);
        if (possibleHeaderIndex < rows.length) {
          const possibleHeaderRow = rows[possibleHeaderIndex];
          const possibleKeys = Object.keys(possibleHeaderRow);
          // 检查是否包含"教室编号"字段
          if (possibleKeys.includes('教室编号')) {
            headerRowIndex = possibleHeaderIndex;
            console.log(`找到表头行（通过说明行推算）: 第 ${headerRowIndex + 1} 行, 字段: ${possibleKeys.slice(0, 5).join(', ')}...`);
            break;
          }
        }
      }
    }
  }
  
  // 由于在控制器中已经使用range从第2行开始读取（第2行作为表头），
  // xlsx库会把第2行作为表头，所以rows数组中的每个元素都是数据行，字段名已经是"教室编号"、"教室名称"等
  // 不需要再查找表头行，直接解析即可
  
  if (rows.length > 0) {
    const firstRowKeys = Object.keys(rows[0]);
    console.log(`第一行数据字段: ${firstRowKeys.slice(0, 5).join(', ')}...`);
  }
  
  rows.forEach((row, index) => {
    
    // 跳过空行或缺少必要字段的行
    const classroomCodeRaw = row['教室编号'];
    const classroomNameRaw = row['教室名称'];
    
    if (!classroomCodeRaw || !classroomNameRaw) {
      return;
    }
    
    const classroomCode = classroomCodeRaw?.toString().trim();
    const classroomName = classroomNameRaw?.toString().trim();
    // 为必填字段提供默认值，避免MongoDB验证失败
    const campus = (row['校区']?.toString().trim() || '未指定');
    const teachingBuilding = (row['教学楼']?.toString().trim() || '未指定');
    const level = parseInt(row['所在楼层']) || 1;
    const classroomType = (row['教室类型']?.toString().trim() || '普通教室');
    const studentMaxNumber = parseInt(row['容纳最大学生数']) || 50;
    // 是否启用：根据模板说明，0=启用，1=不启用。如果字段值是0或'0'，则status=1（启用）；否则status=0（不启用）
    const enableValue = row['是否启用'];
    let status = 1; // 默认为启用
    if (enableValue === 1 || enableValue === '1' || enableValue === '是') {
      status = 0; // 不启用
    } else if (enableValue === 0 || enableValue === '0' || enableValue === '否') {
      status = 1; // 启用
    }
    
    console.log(`解析第 ${index + 1} 行:`, {
      classroomCode,
      classroomName,
      campus,
      teachingBuilding,
      level,
      classroomType,
      studentMaxNumber,
      status
    });
    
    classrooms.push({
      classroomCode,
      classroomName,
      campus,
      teachingBuilding,
      level,
      classroomType,
      studentMaxNumber,
      status
    });
  });
  
  console.log(`解析完成，有效教室数量: ${classrooms.length}`);
  return classrooms;
};

// 解析任课信息Excel
export const parseCourseExcel = (sheets) => {
  const sheetName = '任课信息';
  if (!sheets[sheetName]) {
    throw new Error(`找不到工作表: ${sheetName}`);
  }
  
  const rows = sheets[sheetName];
  const courses = [];
  
  console.log(`开始解析任课信息，总行数: ${rows.length}`);
  
  rows.forEach((row, index) => {
    // 跳过空行或缺少必要字段的行
    const courseCodeRaw = row['课程编号'];
    const courseNameRaw = row['课程名称'];
    
    if (!courseCodeRaw || !courseNameRaw) {
      console.log(`跳过第 ${index + 1} 行（缺少课程编号或课程名称）`);
      return;
    }
    
    const courseCode = courseCodeRaw.toString().trim();
    const courseName = courseNameRaw.toString().trim();
    const teacherCode = row['教师工号']?.toString().trim() || '';
    const teacherName = row['教师名称']?.toString().trim() || '';
    const courseStyle = parseInt(row['课程类型']) || 0; // 0-理论, 1-实验, 2-上机
    const courseType = row['课程性质']?.toString().trim() || '';
    const courseCampus = row['开课校区']?.toString().trim() || '';
    const courseFaculty = row['开课院系']?.toString().trim() || '';
    const totalStudyHour = parseInt(row['总学时']) || 0;
    const studyWeek = row['开课周次']?.toString().trim() || '';
    const studyWeekHour = parseInt(row['周学时']) || 0;
    const continueTimes = parseInt(row['连排节次']) || 0;
    const classroomType = row['指定教室类型']?.toString().trim() || '';
    const classroomCode = row['指定教室']?.toString().trim() || '';
    
    // 解析教学班组成（可能是逗号分隔的字符串）
    let classComposition = [];
    if (row['教学班组成']) {
      const compositionStr = row['教学班组成'].toString().trim();
      if (compositionStr) {
        classComposition = compositionStr.split(',').map(c => c.trim()).filter(c => c);
      }
    }
    
    console.log(`解析第 ${index + 1} 行:`, {
      courseCode, courseName, teacherCode, teacherName, courseStyle, courseType,
      courseCampus, courseFaculty, totalStudyHour, studyWeek, studyWeekHour,
      continueTimes, classroomType, classroomCode, classComposition
    });
    
    courses.push({
      courseCode,
      courseName,
      teacherCode,
      teacherName,
      courseStyle,
      courseType,
      courseCampus,
      courseFaculty,
      totalStudyHour,
      studyWeek,
      studyWeekHour,
      continueTimes,
      classroomType,
      classroomCode,
      classComposition
    });
  });
  
  console.log(`解析完成，有效课程数量: ${courses.length}`);
  return courses;
};

// 解析课程表Excel（格式不同，需要转换为CourseInfo格式）
export const parseCourseTableExcel = (sheets) => {
  const sheetName = '课程表';
  if (!sheets[sheetName]) {
    throw new Error(`找不到工作表: ${sheetName}`);
  }
  
  const rows = sheets[sheetName];
  console.log(`开始解析课程表，总行数: ${rows.length}`);
  
  // 使用Map来聚合相同课程的信息（按课程编号和教师工号分组）
  const courseMap = new Map();
  
  rows.forEach((row, index) => {
    // 跳过空行或缺少必要字段的行
    const courseCodeRaw = row['课程编号'];
    const courseNameRaw = row['课程名称'];
    const teacherCodeRaw = row['教师工号'];
    
    if (!courseCodeRaw || !courseNameRaw || !teacherCodeRaw) {
      console.log(`跳过第 ${index + 1} 行（缺少课程编号、课程名称或教师工号）`);
      return;
    }
    
    const courseCode = courseCodeRaw.toString().trim();
    const courseName = courseNameRaw.toString().trim();
    const teacherCode = teacherCodeRaw.toString().trim();
    const key = `${courseCode}_${teacherCode}`; // 使用课程编号+教师工号作为唯一键
    
    if (!courseMap.has(key)) {
      // 创建新的课程记录
      const teacherName = row['教师姓名']?.toString().trim() || '';
      const courseCampus = row['校区']?.toString().trim() || '';
      const classroomCode = row['教室编号']?.toString().trim() || '';
      const classroomType = row['教室类型']?.toString().trim() || '';
      const classCode = row['班级编号']?.toString().trim() || '';
      
      // 从班级名称推断院系（如果班级名称包含"学院"等关键词）
      let courseFaculty = '未指定';
      const className = row['班级名称']?.toString().trim() || '';
      if (className.includes('计算机')) {
        courseFaculty = '计算机学院';
      } else if (className.includes('数学')) {
        courseFaculty = '数学学院';
      } else if (className.includes('统计')) {
        courseFaculty = '统计学院';
      } else if (className.includes('经济') || className.includes('金融') || className.includes('贸易')) {
        courseFaculty = '经济管理学院';
      } else if (className.includes('外语') || className.includes('英语') || className.includes('法语')) {
        courseFaculty = '外国语学院';
      }
      
      // 收集周次信息（用于生成studyWeek）
      const weeks = new Set();
      if (row['周次']) {
        weeks.add(parseInt(row['周次']) || 1);
      }
      
      // 收集节次信息（用于计算continueTimes）
      const periods = [];
      if (row['节次']) {
        periods.push(parseInt(row['节次']) || 1);
      }
      
      courseMap.set(key, {
        courseCode,
        courseName,
        teacherCode,
        teacherName,
        courseStyle: 0, // 默认理论课
        courseType: '必修课', // 默认必修课
        courseCampus,
        courseFaculty,
        totalStudyHour: 0, // 默认0，后续可以根据需要计算
        studyWeek: '', // 将在后续填充
        studyWeekHour: 0, // 默认0
        continueTimes: periods.length > 0 ? Math.max(...periods) : 0, // 使用最大节次
        classroomType,
        classroomCode,
        classComposition: classCode ? [classCode] : [],
        weeks, // 临时存储周次信息
        periods // 临时存储节次信息
      });
    } else {
      // 更新已存在的课程记录
      const course = courseMap.get(key);
      
      // 合并班级编号
      const classCode = row['班级编号']?.toString().trim();
      if (classCode && !course.classComposition.includes(classCode)) {
        course.classComposition.push(classCode);
      }
      
      // 合并周次
      if (row['周次']) {
        const week = parseInt(row['周次']);
        if (week) course.weeks.add(week);
      }
      
      // 合并节次
      if (row['节次']) {
        const period = parseInt(row['节次']);
        if (period && !course.periods.includes(period)) {
          course.periods.push(period);
          course.continueTimes = Math.max(course.continueTimes, period);
        }
      }
      
      // 更新教室信息（如果为空）
      if (!course.classroomCode && row['教室编号']) {
        course.classroomCode = row['教室编号'].toString().trim();
      }
      if (!course.classroomType && row['教室类型']) {
        course.classroomType = row['教室类型'].toString().trim();
      }
    }
  });
  
  // 转换为CourseInfo格式
  const courses = Array.from(courseMap.values()).map(course => {
    // 生成studyWeek（周次范围，如"1-16"或"1"）
    const sortedWeeks = Array.from(course.weeks).sort((a, b) => a - b);
    if (sortedWeeks.length === 0) {
      course.studyWeek = '1';
    } else if (sortedWeeks.length === 1) {
      course.studyWeek = sortedWeeks[0].toString();
    } else {
      const minWeek = sortedWeeks[0];
      const maxWeek = sortedWeeks[sortedWeeks.length - 1];
      course.studyWeek = `${minWeek}-${maxWeek}`;
    }
    
    // 删除临时字段
    delete course.weeks;
    delete course.periods;
    
    console.log(`解析课程: ${course.courseCode} - ${course.courseName}`, {
      courseCode: course.courseCode,
      teacherCode: course.teacherCode,
      classComposition: course.classComposition,
      studyWeek: course.studyWeek
    });
    
    return course;
  });
  
  console.log(`解析完成，有效课程数量: ${courses.length}`);
  return courses;
};

// 解析预排课Excel
export const parsePreCourseExcel = (sheets) => {
  // 可能没有sheet名称，使用第一个sheet
  const sheetName = Object.keys(sheets)[0];
  const rows = sheets[sheetName];
  const preCourses = [];
  
  rows.forEach(row => {
    if (!row['课程编号']) return;
    
    // 解析周次、星期、节次
    const week = row['排课周次'] ? parseWeekRange(row['排课周次']) : null;
    const dayOfWeek = row['排课星期'] ? parseDayRange(row['排课星期']) : null;
    const periods = row['排课节次'] ? parsePeriodRange(row['排课节次']) : [];
    
    // 为每个周次、星期、节次组合创建记录
    // 这里简化处理，实际需要根据业务逻辑处理
    periods.forEach(period => {
      preCourses.push({
        courseCode: row['课程编号']?.toString().trim(),
        courseName: row['课程名']?.toString().trim(),
        week: week ? week[0] : null,
        classPeriod: period
      });
    });
  });
  
  return preCourses;
};

// 解析不排课时间Excel
export const parseUnscheduledExcel = (sheets) => {
  const unscheduledTimes = [];
  
  // 处理不同sheet（班级不排课、课程不排课、教师不排课）
  Object.keys(sheets).forEach(sheetName => {
    const type = sheetName.includes('班级') ? 'class' : 
                 sheetName.includes('课程') ? 'course' : 'teacher';
    const rows = sheets[sheetName];
    
    rows.forEach(row => {
      if (!row['教师工号'] && !row['课程编号'] && !row['班级编号']) return;
      
      const week = row['不排课周次'] ? parseWeekRange(row['不排课周次'])[0] : null;
      const periods = row['不排课节次'] ? parsePeriodRange(row['不排课节次']) : [];
      
      periods.forEach(period => {
        unscheduledTimes.push({
          type,
          teacherCodes: row['教师工号'] ? [row['教师工号'].toString().trim()] : [],
          courseCodes: row['课程编号'] ? [row['课程编号'].toString().trim()] : [],
          classCodes: row['班级编号'] ? [row['班级编号'].toString().trim()] : [],
          week,
          unscheduledTimes: period
        });
      });
    });
  });
  
  return unscheduledTimes;
};

// 解析周次范围（如 "1-4" -> [1, 2, 3, 4]）
function parseWeekRange(range) {
  if (!range) return [];
  const parts = range.toString().split('-');
  if (parts.length === 1) return [parseInt(parts[0])];
  const start = parseInt(parts[0]);
  const end = parseInt(parts[1]);
  const result = [];
  for (let i = start; i <= end; i++) {
    result.push(i);
  }
  return result;
}

// 解析星期范围（如 "1-2" -> [1, 2]）
function parseDayRange(range) {
  return parseWeekRange(range); // 逻辑相同
}

// 解析节次范围（如 "1-2,3-4" -> [1, 2, 3, 4]）
function parsePeriodRange(range) {
  if (!range) return [];
  const parts = range.toString().split(',');
  const result = [];
  parts.forEach(part => {
    const periodParts = part.trim().split('-');
    if (periodParts.length === 1) {
      result.push(parseInt(periodParts[0]));
    } else {
      const start = parseInt(periodParts[0]);
      const end = parseInt(periodParts[1]);
      for (let i = start; i <= end; i++) {
        result.push(i);
      }
    }
  });
  return result;
}

