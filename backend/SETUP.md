# 后端项目设置指南

## 1. 安装依赖

```bash
cd backend
npm install
```

## 2. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

修改 `.env` 文件中的配置：
- MongoDB连接地址
- JWT密钥
- 邮箱配置（如需要发送验证码）

## 3. 启动MongoDB

确保MongoDB服务已启动：

```bash
# Windows (如果已安装为服务)
# MongoDB应该自动启动

# Linux/Mac
sudo systemctl start mongod
# 或
mongod
```

## 4. 创建uploads目录

```bash
mkdir uploads
```

## 5. 启动后端服务

```bash
# 开发模式
npm run dev

# 生产模式
npm start
```

服务器将在 http://localhost:18080 启动

## 6. 测试API

可以使用Postman或curl测试API：

```bash
# 健康检查
curl http://localhost:18080/health

# 获取所有学校（不需要认证）
curl http://localhost:18080/school/detail/all
```

## 注意事项

1. 邮箱验证码功能需要配置真实的SMTP服务器，否则无法发送验证码
2. 文件上传功能需要确保uploads目录有写入权限
3. 课表生成功能需要实现遗传算法，当前为占位实现
4. 某些复杂功能（如Excel下载）可能需要进一步完善

## 数据库初始化

首次运行前，建议创建一个测试学校：

```javascript
// 可以在MongoDB shell中执行
use coursewise
db.schools.insertOne({
  schoolCode: "TEST001",
  schoolName: "测试学校",
  schoolAddress: "测试地址",
  yqCode: "INVITE123"
})
```



