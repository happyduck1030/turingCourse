import mongoose from 'mongoose';

const preCourseSchema = new mongoose.Schema({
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
  week: {
    type: Number,
    default: null // null表示全部周次
  },
  classPeriod: {
    type: Number,
    required: true // 节次（1-56）
  }
}, {
  timestamps: true
});

export default mongoose.model('PreCourse', preCourseSchema);



