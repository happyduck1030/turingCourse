import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  classCode: {
    type: String,
    required: true
  },
  className: {
    type: String,
    required: true
  },
  classNumber: {
    type: Number,
    required: true
  },
  faculty: {
    type: String,
    required: true
  },
  major: {
    type: String,
    required: true
  },
  majorCode: {
    type: String,
    required: true
  },
  campus: {
    type: String,
    required: true
  },
  classroomCode: {
    type: String,
    default: '' // 固定教室编号
  }
}, {
  timestamps: true
});

// 复合索引：确保同一任务下班级编号唯一
classSchema.index({ taskId: 1, classCode: 1 }, { unique: true });

export default mongoose.model('Class', classSchema);



