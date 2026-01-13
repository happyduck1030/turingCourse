import mongoose from 'mongoose';

const adjustCourseSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  remark: {
    type: String,
    default: ''
  },
  status: {
    type: Number,
    default: 1 // 0-禁用, 1-启用
  }
}, {
  timestamps: true
});

export default mongoose.model('AdjustCourse', adjustCourseSchema);



