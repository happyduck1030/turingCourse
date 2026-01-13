import mongoose from 'mongoose';

const schedulingTaskSchema = new mongoose.Schema({
  taskName: {
    type: String,
    required: true
  },
  taskDesc: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    default: '未开始',
    enum: ['未开始', '进行中', '已完成', '已发布']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  schoolCode: {
    type: String,
    default: ''
  },
  publishType: {
    type: Number,
    default: 0 // 0-未发布, 1-已发布
  }
}, {
  timestamps: true
});

export default mongoose.model('SchedulingTask', schedulingTaskSchema);



