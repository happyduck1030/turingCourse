import jwt from 'jsonwebtoken';
import { errorResponse } from '../utils/response.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 白名单：不需要认证的API路径（支持完整路径和路径模式）
const WHITELIST = [
  // 用户相关（登录、注册等）
  { path: '/user/login', method: 'POST' },
  { path: '/user/register', method: 'POST' },
  { path: '/user/verify/code', method: 'GET' },
  { path: '/user/password/reset', method: 'PUT' },
  
  // 学校相关
  { path: '/school/detail/all', method: 'GET' },
  
  // 下载模板相关（所有GET请求）
  { path: '/download_file/class', method: 'GET' },
  { path: '/download_file/classroom', method: 'GET' },
  { path: '/download_file/course', method: 'GET' },
  { path: '/download_file/teacher', method: 'GET' },
  { path: '/download_file/student', method: 'GET' },
  { path: '/download_file/un-course', method: 'GET' },
  { path: '/download_file/pre-course', method: 'GET' },
  
  // 学生登录和重置密码
  { path: '/stu/login', method: 'POST' },
  { path: '/stu/password/reset', method: 'PUT' },
  
  // 教师登录和重置密码
  { path: '/teacher/login', method: 'POST' },
  { path: '/teacher/password/reset', method: 'PUT' },
  
  // 健康检查
  { path: '/health', method: 'GET' },
];

// 检查请求是否在白名单中
const isWhitelisted = (originalUrl, method) => {
  // 移除查询字符串
  const path = originalUrl.split('?')[0];
  
  const matched = WHITELIST.some((item) => {
    // 检查方法是否匹配
    if (item.method !== method.toUpperCase()) {
      return false;
    }
    // 检查路径是否匹配（精确匹配或路径结尾匹配）
    return path === item.path || path.endsWith(item.path);
  });
  
  if (!matched) {
    console.log('路径不在白名单中:', { path, method: method.toUpperCase(), whitelist: WHITELIST.map(i => i.path) });
  }
  
  return matched;
};

export const authenticate = (req, res, next) => {
  // 使用 originalUrl 获取完整路径（包含路由前缀）
  const fullPath = req.originalUrl || req.url;
  
  console.log('认证中间件检查:', { path: fullPath, method: req.method });
  
  // 检查是否在白名单中
  if (isWhitelisted(fullPath, req.method)) {
    console.log('路径在白名单中，跳过认证');
    return next();
  }

  try {
    const token = req.headers.authorization;
    
    if (!token) {
      console.log('未提供token');
      return res.status(401).json(errorResponse('未提供认证token', 401));
    }

    // 移除可能的 "Bearer " 前缀
    const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;
    
    // 如果token是无效字符串（如"null"），直接拒绝
    if (!actualToken || actualToken === 'null' || actualToken === 'undefined' || actualToken.trim() === '') {
      console.log('token无效:', actualToken);
      return res.status(401).json(errorResponse('token无效', 401));
    }
    
    const decoded = jwt.verify(actualToken, JWT_SECRET);
    req.user = decoded;
    console.log('token验证成功:', decoded.account);
    next();
  } catch (error) {
    console.error('token验证失败:', error.message);
    return res.status(401).json(errorResponse('token无效或已过期', 401));
  }
};

export const optionalAuth = (req, res, next) => {
  try {
    const token = req.headers.authorization;
    if (token) {
      const actualToken = token.startsWith('Bearer ') ? token.slice(7) : token;
      const decoded = jwt.verify(actualToken, JWT_SECRET);
      req.user = decoded;
    }
    next();
  } catch {
    // 忽略token验证错误，继续执行
    next();
  }
};

