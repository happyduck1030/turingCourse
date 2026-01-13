import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from '../config/database.js';
import User from '../models/User.js';
import School from '../models/School.js';

dotenv.config();

const seedData = async () => {
  try {
    // 连接数据库
    await connectDB();
    console.log('数据库连接成功');

    // 创建测试学校
    console.log('正在创建测试学校...');
    const school = await School.findOneAndUpdate(
      { schoolCode: 'TEST001' },
      {
        schoolCode: 'TEST001',
        schoolName: '测试大学',
        schoolAddress: '测试市测试区测试街123号',
        yqCode: 'INVITE123'
      },
      { upsert: true, new: true }
    );
    console.log('学校创建成功:', school.schoolName);

    // 创建管理员用户
    console.log('正在创建管理员用户...');
    let adminUser = await User.findOne({ account: 'admin', schoolCode: 'TEST001' });
    if (adminUser) {
      // 如果用户已存在，检查密码是否需要更新
      const isPasswordHashed = adminUser.password.startsWith('$2a$') || adminUser.password.startsWith('$2b$');
      if (!isPasswordHashed) {
        // 密码未加密，需要更新
        adminUser.password = '123456'; // 会触发pre('save')钩子加密
        await adminUser.save();
      }
    } else {
      // 用户不存在，创建新用户（使用save()会触发pre('save')钩子）
      adminUser = new User({
        account: 'admin',
        username: '系统管理员',
        password: '123456', // pre('save')钩子会自动加密
        email: 'admin@test.edu.cn',
        schoolCode: 'TEST001',
        schoolName: '测试大学',
        schoolAddress: '测试市测试区测试街123号',
        role: 'admin'
      });
      await adminUser.save();
    }
    console.log('管理员用户创建成功:', adminUser.username);

    // 创建测试用户
    console.log('正在创建测试用户...');
    let testUser = await User.findOne({ account: 'testuser', schoolCode: 'TEST001' });
    if (testUser) {
      const isPasswordHashed = testUser.password.startsWith('$2a$') || testUser.password.startsWith('$2b$');
      if (!isPasswordHashed) {
        testUser.password = '123456';
        await testUser.save();
      }
    } else {
      testUser = new User({
        account: 'testuser',
        username: '测试用户',
        password: '123456',
        email: 'test@test.edu.cn',
        schoolCode: 'TEST001',
        schoolName: '测试大学',
        schoolAddress: '测试市测试区测试街123号',
        role: 'admin'
      });
      await testUser.save();
    }
    console.log('测试用户创建成功:', testUser.username);

    // 创建教师用户
    console.log('正在创建教师用户...');
    let teacherUser = await User.findOne({ account: 'teacher001', schoolCode: 'TEST001' });
    if (teacherUser) {
      const isPasswordHashed = teacherUser.password.startsWith('$2a$') || teacherUser.password.startsWith('$2b$');
      if (!isPasswordHashed) {
        teacherUser.password = '123456';
        await teacherUser.save();
      }
    } else {
      teacherUser = new User({
        account: 'teacher001',
        username: '张老师',
        password: '123456',
        email: 'teacher001@test.edu.cn',
        schoolCode: 'TEST001',
        schoolName: '测试大学',
        schoolAddress: '测试市测试区测试街123号',
        role: 'teacher'
      });
      await teacherUser.save();
    }
    console.log('教师用户创建成功:', teacherUser.username);

    // 创建学生用户
    console.log('正在创建学生用户...');
    let studentUser = await User.findOne({ account: 'student001', schoolCode: 'TEST001' });
    if (studentUser) {
      const isPasswordHashed = studentUser.password.startsWith('$2a$') || studentUser.password.startsWith('$2b$');
      if (!isPasswordHashed) {
        studentUser.password = '123456';
        await studentUser.save();
      }
    } else {
      studentUser = new User({
        account: 'student001',
        username: '李同学',
        password: '123456',
        email: 'student001@test.edu.cn',
        schoolCode: 'TEST001',
        schoolName: '测试大学',
        schoolAddress: '测试市测试区测试街123号',
        role: 'student'
      });
      await studentUser.save();
    }
    console.log('学生用户创建成功:', studentUser.username);

    console.log('\n✅ 数据库种子数据创建完成！');
    console.log('\n测试账号信息：');
    console.log('学校代码: TEST001');
    console.log('邀请码: INVITE123');
    console.log('\n用户账号（密码均为: 123456）：');
    console.log('1. 管理员: admin / 123456');
    console.log('2. 测试用户: testuser / 123456');
    console.log('3. 教师: teacher001 / 123456');
    console.log('4. 学生: student001 / 123456');

    process.exit(0);
  } catch (error) {
    console.error('❌ 创建种子数据失败:', error);
    process.exit(1);
  }
};

seedData();

