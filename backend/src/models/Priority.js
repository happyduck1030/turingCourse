import mongoose from 'mongoose';

const prioritySchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  ruleName: {
    type: String,
    required: true
  },
  parentId: {
    type: String,
    default: ''
  },
  priority: {
    type: Number,
    default: 1 // 权重
  }
}, {
  timestamps: true
});

export default mongoose.model('Priority', prioritySchema);



