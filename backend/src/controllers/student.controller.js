import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { generateToken } from '../utils/jwt.js';
import { verifyCode } from '../utils/email.js';

// 学生登录
export const login = async (req, res) => {
  try {
    const { account, password, schoolCode } = req.body;

    const user = await User.findOne({ account, schoolCode, role: 'student' });
    if (!user) {
      return res.status(401).json(errorResponse('账号或密码错误', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('账号或密码错误', 401));
    }

    const token = generateToken({ userId: user._id, account: user.account, role: user.role });

    res.json(successResponse(token, '登录成功'));
  } catch (error) {
    console.error('学生登录错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 获取学生信息
export const getStudentInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user || user.role !== 'student') {
      return res.status(404).json(errorResponse('学生信息不存在', 404));
    }

    res.json(successResponse({
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      email: user.email,
      className: '', // 需要关联班级信息
      classCode: '',
      schoolName: user.schoolName,
      schoolCode: user.schoolCode,
      schoolAddress: user.schoolAddress
    }));
  } catch (error) {
    console.error('获取学生信息错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 更新学生信息
export const updateStudentInfo = async (req, res) => {
  try {
    const { id, username, email, verifyCode: code } = req.body;
    const userId = id || req.user.userId;

    if (email && code) {
      const codeCheck = verifyCode(email, code);
      if (!codeCheck.valid) {
        return res.status(400).json(errorResponse(codeCheck.message, 400));
      }
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    await User.findByIdAndUpdate(userId, updateData);
    
    res.json(successResponse('更新成功'));
  } catch (error) {
    console.error('更新学生信息错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 登出
export const logout = async (req, res) => {
  res.json(successResponse('登出成功'));
};

// 重置密码
export const resetPassword = async (req, res) => {
  try {
    const { email } = req.query;
    const { verifyCode: code, newPassword } = req.body;

    const codeCheck = verifyCode(email, code);
    if (!codeCheck.valid) {
      return res.status(400).json(errorResponse(codeCheck.message, 400));
    }

    const user = await User.findOne({ email, role: 'student' });
    if (!user) {
      return res.status(404).json(errorResponse('学生不存在', 404));
    }

    user.password = newPassword;
    await user.save();

    res.json(successResponse('密码重置成功'));
  } catch (error) {
    console.error('重置密码错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};



