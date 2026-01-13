import mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema({
  schoolCode: {
    type: String,
    required: true,
    unique: true
  },
  schoolName: {
    type: String,
    required: true
  },
  schoolAddress: {
    type: String,
    default: ''
  },
  yqCode: {
    type: String,
    default: '' // 邀请码
  }
}, {
  timestamps: true
});

export default mongoose.model('School', schoolSchema);



