import mongoose from 'mongoose';

const unscheduledTimeSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  type: {
    type: String,
    enum: ['class', 'teacher', 'course'],
    required: true
  },
  // 根据类型，存储不同的关联ID
  classCodes: {
    type: [String],
    default: []
  },
  teacherCodes: {
    type: [String],
    default: []
  },
  courseCodes: {
    type: [String],
    default: []
  },
  week: {
    type: Number,
    default: null // null表示全部周次
  },
  unscheduledTimes: {
    type: Number,
    required: true // 不排课节次（1-56）
  }
}, {
  timestamps: true
});

export default mongoose.model('UnscheduledTime', unscheduledTimeSchema);



