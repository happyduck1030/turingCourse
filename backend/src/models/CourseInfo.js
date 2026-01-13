import mongoose from 'mongoose';

const courseInfoSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  courseCode: {
    type: String,
    required: true
  },
  courseName: {
    type: String,
    required: true
  },
  teacherCode: {
    type: String,
    required: true
  },
  teacherName: {
    type: String,
    required: true
  },
  courseStyle: {
    type: Number,
    required: true // 0-理论, 1-实验, 2-上机
  },
  courseType: {
    type: String,
    required: true // 必修课、选修课
  },
  courseCampus: {
    type: String,
    required: true
  },
  courseFaculty: {
    type: String,
    required: true
  },
  totalStudyHour: {
    type: Number,
    required: true
  },
  studyWeek: {
    type: String,
    required: true // 开课周次，如 "1-16"
  },
  studyWeekHour: {
    type: Number,
    required: true
  },
  continueTimes: {
    type: Number,
    default: 0 // 连排节次
  },
  classroomType: {
    type: String,
    default: '' // 指定教室类型
  },
  classroomCode: {
    type: String,
    default: '' // 指定教室编号
  },
  classComposition: {
    type: [String],
    default: [] // 教学班组成（班级编号列表）
  }
}, {
  timestamps: true
});

export default mongoose.model('CourseInfo', courseInfoSchema);



