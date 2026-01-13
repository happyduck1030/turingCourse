import mongoose from 'mongoose';

const mergeCourseSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SchedulingTask',
    required: true
  },
  courseCode: {
    type: String,
    required: true
  },
  classComposition: {
    type: [String],
    required: true // 教学班的代码列表
  }
}, {
  timestamps: true
});

// 复合索引
mergeCourseSchema.index({ taskId: 1, courseCode: 1 });

export default mongoose.model('MergeCourse', mergeCourseSchema);



