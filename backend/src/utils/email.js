import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// 验证码存储（生产环境应使用Redis）
const codeStore = new Map();

// 创建邮件传输器
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.example.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// 生成6位数字验证码
export const generateCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// 发送验证码邮件
export const sendVerificationCode = async (email) => {
  try {
    const code = generateCode();
    const transporter = createTransporter();

    // 存储验证码，5分钟过期
    codeStore.set(email, {
      code,
      expiresAt: Date.now() + 5 * 60 * 1000
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'CourseWise 验证码',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>CourseWise 验证码</h2>
          <p>您的验证码是：</p>
          <h1 style="color: #1890ff; font-size: 32px;">${code}</h1>
          <p>验证码有效期为5分钟，请勿泄露给他人。</p>
        </div>
      `
    });

    return { success: true };
  } catch (error) {
    console.error('发送邮件失败:', error);
    return { success: false, error: error.message };
  }
};

// 验证验证码
export const verifyCode = (email, code) => {
  const stored = codeStore.get(email);
  
  if (!stored) {
    return { valid: false, message: '验证码不存在或已过期' };
  }

  if (Date.now() > stored.expiresAt) {
    codeStore.delete(email);
    return { valid: false, message: '验证码已过期' };
  }

  if (stored.code !== code) {
    return { valid: false, message: '验证码错误' };
  }

  codeStore.delete(email);
  return { valid: true };
};

// 清理过期验证码
setInterval(() => {
  const now = Date.now();
  for (const [email, data] of codeStore.entries()) {
    if (now > data.expiresAt) {
      codeStore.delete(email);
    }
  }
}, 60 * 1000); // 每分钟清理一次



