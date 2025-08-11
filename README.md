# GBase用户分析系统 - 多产品通用平台

支持多款产品的用户分析平台，基于用户邮箱后缀进行用户类型分类和使用情况分析。

## 支持的产品

- **GBase** - 主力产品，支持Bot和消息分析
- **GBase Support** - 客服支持产品，支持工单和响应时间分析
- **Felo Subtitles** - 字幕生成产品，支持字幕和翻译分析
- **GBase GTM** - Go-to-Market产品，支持营销活动和转化分析

## 功能特性

### 🔐 用户认证系统
- **JWT token认证** - 安全的用户身份验证
- **角色权限管理** - 支持管理员和分析师角色
- **登录会话管理** - 自动token刷新和持久化
- **安全中间件** - API访问控制和权限验证

### 🏷️ 用户类型分类（基于邮箱后缀）
- **个人用户**: gmail.com, qq.com, 163.com等免费邮箱
- **企业用户**: 公司域名邮箱
- **教育机构**: .edu, .edu.cn等教育域名
- **政府机关**: .gov, .gov.cn等政府域名
- **非营利组织**: .org等非营利域名

### 📊 用户活跃度分析
- 注册时间分析
- 最后活跃时间分析
- 各时间窗口活跃用户统计（今日、7天、30天、90天等）
- 用户留存率分析
- 月度注册趋势

### 3. 使用情况分析
- Bot数量统计
- 消息数量统计  
- 存储容量使用统计
- 重度用户和轻度用户识别
- 各用户类型使用情况对比

### 4. 多产品管理功能
- **多产品概览** - 所有产品的整体数据展示
- **单产品分析** - 针对特定产品的深度分析
- **产品对比分析** - 多个产品间的横向对比
- **跨产品用户分析** - 识别使用多个产品的用户
- **产品健康度评分** - 基于多维指标的产品健康评估

### 5. 数据可视化Dashboard
- **三种视图模式**：多产品概览、单产品分析、产品对比
- **产品选择器** - 快速切换和过滤产品数据
- **交互式图表** - 饼图、柱状图、折线图、雷达图
- **实时数据更新** - 支持产品数据的动态刷新
- **响应式设计** - 适配不同屏幕尺寸

## 项目结构

```
GBase-user-analyze/
├── backend/                 # 后端API服务
│   ├── models/             # 数据模型
│   │   └── productModel.js         # 产品配置模型
│   ├── utils/              # 工具模块
│   │   ├── userTypeClassifier.js   # 用户类型分类
│   │   ├── timeAnalyzer.js         # 时间分析工具
│   │   ├── usageAnalyzer.js        # 使用情况分析
│   │   └── multiProductAnalyzer.js # 多产品分析工具
│   ├── server.js           # 主服务器文件
│   ├── package.json        # 后端依赖
│   └── .env.example        # 环境变量示例
├── frontend/               # 前端Dashboard
│   ├── src/
│   │   ├── components/     # React组件
│   │   │   ├── ProductSelector.js      # 产品选择器
│   │   │   ├── MultiProductOverview.js # 多产品概览
│   │   │   └── ProductComparison.js    # 产品对比
│   │   ├── App.js          # 主应用组件
│   │   ├── index.js        # 入口文件
│   │   └── index.css       # 样式文件
│   ├── public/
│   │   └── index.html      # HTML模板
│   └── package.json        # 前端依赖
├── package.json            # 根目录脚本
└── README.md              # 项目说明
```

## 🚀 快速开始

### 📋 环境要求
- **Node.js** >= 16.0.0
- **npm** >= 8.0.0  
- **MongoDB** >= 5.0 (推荐) 或使用Docker
- **Git** (代码管理)

### 🐳 方案1: Docker一键启动 (推荐)

```bash
# 1. 克隆项目
git clone https://github.com/baoshi1970/gbase-user-analyze.git
cd gbase-user-analyze

# 2. 启动所有服务
docker-compose up -d

# 3. 访问应用
open http://localhost:3000
```

### 💻 方案2: 本地开发环境

#### 2.1 环境配置
```bash
# 1. 克隆项目
git clone https://github.com/baoshi1970/gbase-user-analyze.git
cd gbase-user-analyze

# 2. 安装依赖
npm run install-all

# 3. 配置环境变量
cp .env.example backend/.env
# 编辑 backend/.env 设置数据库连接等配置

# 4. 启动MongoDB (如果本地安装)
# Windows: net start MongoDB
# Linux/Mac: sudo systemctl start mongod
```

#### 2.2 启动应用
```bash
# 同时启动前端和后端
npm run dev

# 或分别启动
npm run server  # 后端 (端口3001) 
npm run client  # 前端 (端口3000)
```

### 🌐 访问应用

- **前端Dashboard**: http://localhost:3000
- **后端API**: http://localhost:3001
- **API文档**: http://localhost:3001/api

### 🔑 默认登录账号

| 角色 | 用户名 | 密码 | 权限 |
|------|--------|------|------|
| 管理员 | admin | admin123 | 全部功能 |
| 分析师 | analyst | analyst123 | 数据分析 |

## 🔌 API接口说明

> **⚠️ 注意**: 所有API端点都需要JWT token认证，请先登录获取token。

### 🔐 认证API
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 🏢 产品管理API
- `GET /api/products` - 获取所有产品列表
- `GET /api/product-categories` - 获取产品分类

### 📊 多产品分析API
- `GET /api/multi-product-overview` - 多产品概览数据
- `GET /api/product-comparison?products=id1,id2` - 产品对比数据
- `GET /api/user-overlap` - 用户重叠分析
- `GET /api/product-health` - 产品健康度评分

### 📈 单产品分析API（支持产品过滤）
- `GET /api/overview?product=productId` - 总体概览数据
- `GET /api/user-types?product=productId` - 用户类型分布
- `GET /api/user-activity?product=productId` - 用户活跃度统计
- `GET /api/user-retention?product=productId` - 用户留存统计
- `GET /api/user-usage?product=productId` - 用户使用情况分析
- `GET /api/usage-by-type?product=productId` - 按类型的使用情况
- `GET /api/monthly-trend?product=productId` - 月度趋势

### 👤 用户搜索API
- `GET /api/search-users?query=xxx` - 搜索个人用户
- `GET /api/enterprises` - 获取企业列表
- `GET /api/user-details/:userId` - 获取用户详情

### 💾 数据管理API (需要管理员权限)
- `GET /api/users` - 获取所有用户数据
- `POST /api/users` - 添加用户数据
- `POST /api/users/import` - 批量导入用户日志

### 🏥 系统监控API
- `GET /api/health` - 系统健康检查
- `GET /api/system/status` - 系统状态 (管理员)

### API响应格式
```json
{
  "success": true,
  "data": {
    // 响应数据
  }
}
```

## 示例数据

系统包含多产品示例用户数据用于演示：

```javascript
// GBase产品用户
{
  id: 1,
  email: 'user1@gmail.com',
  productId: 'gbase',
  registeredTime: '2024-01-15',
  lastActiveTime: '2024-08-09', 
  botCount: 3,
  messageCount: 1250,
  storageUsed: 150
}

// GBase Support产品用户
{
  id: 4,
  email: 'support1@company.com',
  productId: 'gbase-support',
  registeredTime: '2024-03-15',
  lastActiveTime: '2024-08-09',
  ticketCount: 45,
  responseTime: 2.5,
  satisfactionScore: 4.2
}
```

### 产品配置
系统支持灵活的产品配置，每个产品包含：
- 产品标识和显示名称
- 产品类别（核心、支持、媒体、营销）
- 主要指标配置
- 产品颜色主题

## 📖 使用手册

### 🎯 操作流程

1. **登录系统**
   - 访问 http://localhost:3000
   - 使用默认账号登录 (admin/admin123 或 analyst/analyst123)
   - 系统会自动保存登录状态

2. **查看多产品概览**
   - 默认进入多产品概览页面
   - 查看所有产品的整体数据
   - 产品健康度评分和对比

3. **分析单个产品** 
   - 选择特定产品进行深度分析
   - 查看用户类型分布、活跃度、使用情况
   - 支持时间窗口筛选

4. **产品对比分析**
   - 切换到产品对比页面  
   - 选择多个产品进行横向对比
   - 分析用户重叠和差异

5. **用户详情查询**
   - 搜索具体用户信息
   - 查看用户详细资料和使用记录
   - 企业用户管理

6. **批量数据导入** (管理员)
   - CSV格式用户日志导入
   - 智能产品选择和字段映射
   - 数据验证和错误处理
   - 导入结果统计和反馈

### 🛠️ 高级配置

#### MongoDB配置
```bash
# 连接字符串配置 (backend/.env)
MONGODB_URI=mongodb://localhost:27017/gbase-user-analyze

# Docker MongoDB
MONGODB_URI=mongodb://admin:password123@mongodb:27017/gbase-user-analyze?authSource=admin
```

#### JWT安全配置
```bash
# 生成安全密钥
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# 在 .env 中设置
JWT_SECRET=your-generated-secret-key
JWT_EXPIRY=24h
```

#### API限制配置
```bash
# 请求频率限制
RATE_LIMIT_WINDOW_MS=900000  # 15分钟
RATE_LIMIT_MAX_REQUESTS=100  # 最大请求数
```

## 💻 技术栈

### 🔧 后端技术
- **Node.js + Express.js** - 服务器框架
- **JWT + bcryptjs** - 认证和加密
- **Mongoose** - MongoDB ODM
- **Express-rate-limit + Helmet** - 安全中间件
- **Moment.js** - 时间处理
- **CORS** - 跨域支持

### 🎨 前端技术
- **React 18** - 用户界面框架
- **Axios** - HTTP客户端和认证
- **Recharts** - 数据可视化图表库
- **Ant Design** - UI组件库
- **React Hooks** - 状态管理

### 🐳 部署技术
- **Docker + Docker Compose** - 容器化部署
- **Nginx** - 反向代理和静态服务
- **MongoDB** - 数据持久化
- **Redis** - 缓存加速 (可选)

## 🚨 故障排除

### 常见问题

#### 1. MongoDB连接失败
```bash
# 检查MongoDB服务状态
# Windows
net start MongoDB

# Linux/macOS  
sudo systemctl status mongod
sudo systemctl start mongod

# Docker
docker-compose logs mongodb
```

#### 2. JWT Token过期
- **问题**: 提示"Invalid token"或401错误  
- **解决**: 重新登录或检查JWT_SECRET配置

#### 3. 端口占用
```bash  
# 查找端口占用进程
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# 结束进程 (Windows)
taskkill /PID <PID> /F
```

#### 4. 依赖安装失败
```bash
# 清理缓存重新安装
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### 5. Docker相关问题
```bash
# 重新构建镜像
docker-compose build --no-cache

# 查看日志
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 📚 扩展功能

### 🔄 实时数据更新
- WebSocket集成
- 实时用户活跃状态
- 动态数据刷新

### 📍 更多分析维度
- **地理位置分析** - 用户地域分布
- **设备类型分析** - 移动端/桌面端使用情况
- **行为路径分析** - 用户操作流程追踪
- **付费用户分析** - 收入和转化分析

### 🔌 第三方集成
- **Slack通知** - 重要数据变化提醒
- **邮件报告** - 定期数据报表
- **Webhook支持** - 数据同步接口

## 👨‍💻 开发指南

### 🆕 添加新产品
```javascript
// 1. 在 backend/models/productModel.js 中添加配置
{
  id: 'new-product',
  name: '新产品',
  category: 'core',
  metrics: {
    primary: ['userCount', 'customMetric'],
    secondary: ['newField']
  }
}

// 2. 更新用户数据模型
// 3. 前端添加产品特定组件
```

### 🏷️ 新增用户类型
```javascript
// backend/utils/userTypeClassifier.js
const emailPatterns = {
  newType: ['@newcompany.com', '@special.org']
}
```

### 📊 新增分析维度
1. **后端**: 在分析工具中添加逻辑
2. **API**: 更新端点返回新字段
3. **前端**: 添加新图表组件

### 🔧 自定义配置
- 每个产品支持独立指标配置
- 动态图表渲染
- 灵活的数据模型扩展

## 📄 文档链接

- **📖 [环境配置指南](ENVIRONMENT_SETUP.md)** - 详细环境搭建
- **🔒 [API安全文档](API_SECURITY_README.md)** - 安全配置说明  
- **⏰ [时间窗口指南](TIME_WINDOW_GUIDE.md)** - 时间分析功能

## 🤝 贡献指南

1. **Fork项目** 并创建功能分支
2. **提交更改** 并添加测试
3. **发起Pull Request** 详细描述修改
4. **代码审查** 通过后合并

## 📞 技术支持

- **🐛 Bug报告**: [GitHub Issues](https://github.com/baoshi1970/gbase-user-analyze/issues)
- **💡 功能建议**: [GitHub Discussions](https://github.com/baoshi1970/gbase-user-analyze/discussions)  
- **📧 联系方式**: [项目维护者]

## 📜 开源协议

**MIT License** - 详见 [LICENSE](LICENSE) 文件

---

⭐ **如果这个项目对你有帮助，请给个Star支持！** ⭐