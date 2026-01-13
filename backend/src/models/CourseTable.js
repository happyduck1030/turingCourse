import mongoose from 'mongoose';

const courseTableSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  week: {
    type: Number,
    required: true
  },
  datetime: {
    type: Date,
    required: true
  },
  classPeriod: {
    type: Number,
    required: true // 节次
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
  classroomCode: {
    type: String,
    required: true
  },
  classroomName: {
    type: String,
    required: true
  },
  level: {
    type: Number,
    default: 0
  },
  teachingBuilding: {
    type: String,
    default: ''
  },
  classCode: {
    type: String,
    required: true
  },
  className: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// 索引
courseTableSchema.index({ taskId: 1, week: 1, classPeriod: 1 });

export default mongoose.model('CourseTable', courseTableSchema);



