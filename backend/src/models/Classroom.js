import mongoose from 'mongoose';

const classroomSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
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
  campus: {
    type: String,
    required: true
  },
  teachingBuilding: {
    type: String,
    required: true
  },
  level: {
    type: Number,
    required: true
  },
  classroomType: {
    type: String,
    required: true
  },
  studentMaxNumber: {
    type: Number,
    required: true
  },
  status: {
    type: Number,
    default: 1, // 0-禁用, 1-启用
    enum: [0, 1]
  }
}, {
  timestamps: true
});

// 复合索引
classroomSchema.index({ taskId: 1, classroomCode: 1 }, { unique: true });

export default mongoose.model('Classroom', classroomSchema);



