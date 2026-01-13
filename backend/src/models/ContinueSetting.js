import mongoose from 'mongoose';

const continueSettingSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true,
    unique: true
  },
  twoContinueStart: {
    type: String,
    default: '' // 两节连排开始节次，以,隔开
  },
  fourContinueStart: {
    type: String,
    default: '' // 四节连排开始节次，以,隔开
  },
  theoryCourse: {
    type: Number,
    default: 0 // 0-不连排, 2-两节连排, 4-四节连排
  },
  experimentCourse: {
    type: Number,
    default: 0
  },
  computerCourse: {
    type: Number,
    default: 0
  },
  strategy: {
    type: Number,
    default: 0 // 0-单双周拆分, 1-降低连排节次
  }
}, {
  timestamps: true
});

export default mongoose.model('ContinueSetting', continueSettingSchema);



