import mongoose from 'mongoose';

const scheduleStatusSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true,
    unique: true
  },
  type: {
    type: Number,
    default: 0, // 0-排课, 1-调课
    enum: [0, 1]
  },
  status: {
    type: Number,
    default: 0, // 0-未生成, 1-正在生成, 2-已生成
    enum: [0, 1, 2]
  },
  startDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model('ScheduleStatus', scheduleStatusSchema);



