import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database.js';
import User from '../models/User.js';

dotenv.config();

const fixPasswords = async () => {
  try {
    await connectDB();
    console.log('数据库连接成功');

    // 获取所有用户
    const users = await User.find({});
    console.log(`找到 ${users.length} 个用户`);

    let fixedCount = 0;
    for (const user of users) {
      // 检查密码是否已加密（bcrypt哈希以$2a$或$2b$开头）
      const isPasswordHashed = user.password && (user.password.startsWith('$2a$') || user.password.startsWith('$2b$'));
      
      if (!isPasswordHashed) {
        console.log(`修复用户 ${user.account} 的密码...`);
        // 直接使用bcrypt加密密码，然后使用updateOne直接更新，避免触发pre('save')钩子再次加密
        const hashedPassword = await bcrypt.hash('123456', 10);
        await User.updateOne({ _id: user._id }, { password: hashedPassword });
        fixedCount++;
        console.log(`✓ 用户 ${user.account} 的密码已加密`);
      } else {
        console.log(`用户 ${user.account} 的密码已经是加密的，跳过`);
      }
    }

    console.log(`\n✅ 完成！修复了 ${fixedCount} 个用户的密码`);
    process.exit(0);
  } catch (error) {
    console.error('❌ 修复密码失败:', error);
    process.exit(1);
  }
};

fixPasswords();

