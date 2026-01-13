import User from '../models/User.js';
import School from '../models/School.js';
import { successResponse, errorResponse } from '../utils/response.js';
import { generateToken } from '../utils/jwt.js';
import { sendVerificationCode as sendEmailVerificationCode, verifyCode } from '../utils/email.js';

// 用户注册
export const register = async (req, res) => {
  try {
    const { account, username, password, email, verifyCode: code, schoolCode, yqCode } = req.body;

    // 验证验证码
    const codeCheck = verifyCode(email, code);
    if (!codeCheck.valid) {
      return res.status(400).json(errorResponse(codeCheck.message, 400));
    }

    // 验证学校代码和邀请码
    const school = await School.findOne({ schoolCode });
    if (!school) {
      return res.status(400).json(errorResponse('学校代码不存在', 400));
    }
    if (yqCode && school.yqCode && school.yqCode !== yqCode) {
      return res.status(400).json(errorResponse('邀请码错误', 400));
    }

    // 检查账号是否已存在
    const existingUser = await User.findOne({ $or: [{ account }, { email }] });
    if (existingUser) {
      return res.status(400).json(errorResponse('账号或邮箱已存在', 400));
    }

    // 创建用户
    const user = await User.create({
      account,
      username,
      password,
      email,
      schoolCode,
      schoolName: school.schoolName || '',
      schoolAddress: school.schoolAddress || ''
    });

    const token = generateToken({ userId: user._id, account: user.account, role: user.role });

    res.json(successResponse(token, '注册成功'));
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 用户登录
export const login = async (req, res) => {
  try {
    console.log('登录请求:', req.body);
    const { account, password, schoolCode } = req.body;

    if (!account || !password) {
      return res.status(400).json(errorResponse('账号和密码不能为空', 400));
    }

    const user = await User.findOne({ account, schoolCode });
    if (!user) {
      console.log('用户不存在:', { account, schoolCode });
      return res.status(401).json(errorResponse('账号或密码错误', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      console.log('密码错误:', account);
      return res.status(401).json(errorResponse('账号或密码错误', 401));
    }

    const token = generateToken({ userId: user._id, account: user.account, role: user.role });
    console.log('登录成功:', account);

    res.json(successResponse(token, '登录成功'));
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 获取用户信息
export const getUserInfo = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json(errorResponse('用户不存在', 404));
    }

    res.json(successResponse({
      id: user._id,
      username: user.username,
      avatar: user.avatar,
      email: user.email,
      schoolName: user.schoolName,
      schoolCode: user.schoolCode,
      schoolAddress: user.schoolAddress
    }));
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 更新用户信息
export const updateUserInfo = async (req, res) => {
  try {
    const { id, username, email, verifyCode: code } = req.body;
    const userId = id || req.user.userId;

    // 如果更新邮箱，验证验证码
    if (email && code) {
      const codeCheck = verifyCode(email, code);
      if (!codeCheck.valid) {
        return res.status(400).json(errorResponse(codeCheck.message, 400));
      }
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');
    
    res.json(successResponse('更新成功'));
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 登出
export const logout = async (req, res) => {
  // JWT是无状态的，登出主要是前端清除token
  // 如果需要token黑名单功能，可以在这里实现
  res.json(successResponse('登出成功'));
};

// 发送验证码
export const sendVerificationCode = async (req, res) => {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json(errorResponse('请提供邮箱地址', 400));
    }

    const result = await sendEmailVerificationCode(email);
    if (result.success) {
      res.json(successResponse('验证码发送成功'));
    } else {
      res.status(500).json(errorResponse(result.error || '验证码发送失败'));
    }
  } catch (error) {
    console.error('发送验证码错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 重置密码
export const resetPassword = async (req, res) => {
  try {
    const { email } = req.query;
    const { verifyCode: code, newPassword } = req.body;

    // 验证验证码
    const codeCheck = verifyCode(email, code);
    if (!codeCheck.valid) {
      return res.status(400).json(errorResponse(codeCheck.message, 400));
    }

    // 更新密码
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json(errorResponse('用户不存在', 404));
    }

    user.password = newPassword;
    await user.save();

    res.json(successResponse('密码重置成功'));
  } catch (error) {
    console.error('重置密码错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

// 注销账号
export const deleteAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.userId);
    res.json(successResponse('账号注销成功'));
  } catch (error) {
    console.error('注销账号错误:', error);
    res.status(500).json(errorResponse(error.message));
  }
};

