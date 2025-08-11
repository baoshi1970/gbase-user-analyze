# 🚀 环境配置指南

## 📋 基础环境要求

### 必需软件
- **Node.js** >= 16.0.0 ✅ (已安装 v22.16.0)
- **npm** >= 8.0.0 ✅ (已安装 v10.9.2)
- **MongoDB** >= 5.0 ❌ (未安装)
- **Git** ✅ (已配置)

### 可选软件
- **Docker** & **Docker Compose** (推荐)
- **Redis** (缓存加速)
- **Nginx** (反向代理)

---

## 🛠️ 快速启动方案

### 方案1: Docker一键启动 (推荐)

```bash
# 1. 克隆项目
git clone https://github.com/baoshi1970/gbase-user-analyze.git
cd gbase-user-analyze

# 2. 复制环境变量
cp .env.example .env

# 3. 启动所有服务
docker-compose up -d

# 4. 查看服务状态
docker-compose ps
```

**访问地址:**
- 🌐 前端: http://localhost:3000
- 🔗 后端API: http://localhost:3001
- 🗄️ MongoDB: localhost:27017

### 方案2: 本地开发环境

#### 2.1 安装MongoDB

**Windows:**
```bash
# 下载并安装 MongoDB Community Server
# https://www.mongodb.com/try/download/community

# 启动服务
net start MongoDB
```

**Linux/Mac:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y mongodb

# CentOS/RHEL
sudo yum install -y mongodb-org

# 启动服务
sudo systemctl start mongod
sudo systemctl enable mongod
```

#### 2.2 启动应用

```bash
# 1. 安装所有依赖
npm run install-all

# 2. 创建环境变量文件
cp .env.example backend/.env

# 3. 启动开发服务器
npm run dev
```

---

## ⚙️ 环境变量配置

### 后端环境变量 (.env)

```bash
# 数据库
MONGODB_URI=mongodb://localhost:27017/gbase-user-analyze

# JWT安全
JWT_SECRET=your-super-secret-jwt-key-change-in-production-minimum-32-characters
JWT_EXPIRY=24h

# 服务配置
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# API限制
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 前端环境变量 (.env)

```bash
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_APP_NAME=GBase用户分析系统
```

---

## 🔧 开发工具配置

### VSCode推荐插件
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-eslint",
    "ms-vscode.vscode-json",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next"
  ]
}
```

### ESLint配置 (package.json)
```json
{
  "eslintConfig": {
    "extends": ["react-app", "react-app/jest"],
    "rules": {
      "no-unused-vars": "warn",
      "no-console": "warn"
    }
  }
}
```

---

## 🐳 Docker详细配置

### 服务架构
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Nginx     │    │  Frontend   │    │  Backend    │
│   (80/443)  │────│   (3000)    │────│   (3001)    │
└─────────────┘    └─────────────┘    └─────────────┘
                                            │
                   ┌─────────────┐    ┌─────────────┐
                   │    Redis    │    │  MongoDB    │
                   │   (6379)    │    │   (27017)   │
                   └─────────────┘    └─────────────┘
```

### Docker命令参考

```bash
# 构建并启动
docker-compose up --build -d

# 查看日志
docker-compose logs -f backend
docker-compose logs -f frontend

# 停止服务
docker-compose down

# 清理数据
docker-compose down -v
```

---

## 🔐 安全配置

### JWT密钥生成
```bash
# 生成安全的JWT密钥
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 数据库安全
```javascript
// MongoDB用户创建
use gbase-user-analyze
db.createUser({
  user: "gbase_user",
  pwd: "secure_password_123",
  roles: [
    { role: "readWrite", db: "gbase-user-analyze" }
  ]
})
```

---

## 📊 监控和日志

### 健康检查端点
- `GET /api/health` - 应用健康状态
- `GET /api/system/status` - 系统状态 (需要admin权限)

### 日志配置
```javascript
// 日志文件位置
backend/logs/
├── app.log          # 应用日志
├── error.log        # 错误日志
└── access.log       # 访问日志
```

---

## 🚨 常见问题解决

### MongoDB连接失败
```bash
# 检查服务状态
sudo systemctl status mongod

# 重启服务
sudo systemctl restart mongod

# 检查端口占用
netstat -tulpn | grep :27017
```

### 端口占用
```bash
# 查找占用进程
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# 结束进程
taskkill /PID <PID> /F
```

### 权限问题
```bash
# 清理npm缓存
npm cache clean --force

# 修复权限
sudo chown -R $(whoami) ~/.npm
```

---

## 🎯 生产环境部署

### 环境变量示例
```bash
NODE_ENV=production
MONGODB_URI=mongodb://username:password@localhost:27017/gbase-user-analyze
JWT_SECRET=your-production-jwt-secret-minimum-64-characters-long
FRONTEND_URL=https://your-domain.com
```

### PM2进程管理
```bash
# 安装PM2
npm install -g pm2

# 启动应用
pm2 start backend/server.js --name gbase-backend
pm2 startup
pm2 save
```

### Nginx反向代理
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

---

## 📞 技术支持

如遇问题，请检查：
1. 📋 [环境要求](#基础环境要求)
2. 🔍 [常见问题](#常见问题解决)
3. 📝 [项目文档](README.md)
4. 🐛 [Issue报告](https://github.com/baoshi1970/gbase-user-analyze/issues)