const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 安全和认证中间件
const { authenticateToken, requireRole, login, getCurrentUser } = require('./middleware/auth');
const { rateLimits, helmetConfig, logSuspiciousActivity } = require('./middleware/security');

// 数据服务
const dataService = require('./services/dataService');

// 路由
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

// 安全配置
app.use(helmetConfig);
app.use(logSuspiciousActivity);
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 全局频率限制
app.use(rateLimits.general);

// 初始化数据服务
dataService.initialize().then(() => {
  console.log('📊 数据服务初始化完成');
}).catch(err => {
  console.error('❌ 数据服务初始化失败:', err);
});

// ========== 认证API ==========
// 登录
app.post('/api/auth/login', rateLimits.auth, login);

// 获取当前用户信息
app.get('/api/auth/me', authenticateToken, getCurrentUser);

// 获取数据状态API
app.get('/api/system/status', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const dbStatus = dataService.getDatabaseStatus();
    const dataStats = await dataService.getDataStats();
    
    res.json({
      success: true,
      data: {
        database: dbStatus,
        stats: dataStats,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// API路由
app.use('/api', apiRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: dataService.getDatabaseStatus()
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
    path: req.originalUrl
  });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('🚨 服务器错误:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ${process.env.APP_NAME || 'GBase多产品用户分析系统'}启动成功！`);
  console.log(`📊 服务器运行在端口: ${PORT}`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`📱 前端Dashboard: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`🔐 数据模式: ${dataService.getDatabaseStatus().mode}`);
  
  console.log(`\n📋 API端点列表:`);
  console.log(`\n🔐 认证API:`);
  console.log(`- POST /api/auth/login - 用户登录`);
  console.log(`- GET /api/auth/me - 获取当前用户信息`);
  
  console.log(`\n🏢 产品管理API:`);
  console.log(`- GET /api/products - 获取所有产品列表`);
  console.log(`- GET /api/product-categories - 获取产品分类`);
  console.log(`- GET /api/time-windows - 获取时间窗口选项`);
  
  console.log(`\n🔍 多产品分析API:`);
  console.log(`- GET /api/multi-product-overview - 多产品概览`);
  console.log(`- GET /api/product-comparison?products=id1,id2 - 产品对比`);
  console.log(`- GET /api/user-overlap - 用户重叠分析`);
  console.log(`- GET /api/product-health - 产品健康度评分`);
  
  console.log(`\n📈 单产品分析API (支持?product=productId过滤):`);
  console.log(`- GET /api/overview - 总体概览`);
  console.log(`- GET /api/user-types - 用户类型分布`);
  console.log(`- GET /api/user-activity - 用户活跃度`);
  console.log(`- GET /api/user-retention - 用户留存`);
  console.log(`- GET /api/user-usage - 用户使用情况`);
  console.log(`- GET /api/usage-by-type - 按类型的使用情况`);
  console.log(`- GET /api/monthly-trend - 月度趋势`);
  
  console.log(`\n👤 用户搜索和详情API:`);
  console.log(`- GET /api/search-users?query=xxx - 搜索个人用户`);
  console.log(`- GET /api/enterprises - 获取企业列表`);
  console.log(`- GET /api/enterprise-members?enterprise=xxx - 获取企业成员`);
  console.log(`- GET /api/user-details/:userId - 获取用户详情`);
  console.log(`- GET /api/enterprise-stats?enterprise=xxx - 获取企业统计`);
  
  console.log(`\n💾 数据管理API:`);
  console.log(`- GET /api/users - 获取所有用户数据 (管理员)`);
  console.log(`- POST /api/users - 添加用户数据 (管理员)`);
  
  console.log(`\n⚙️ 系统API:`);
  console.log(`- GET /api/system/status - 系统状态 (管理员)`);
  console.log(`- GET /health - 健康检查`);
  
  console.log(`\n🎯 支持的产品: GBase, GBase Support, Felo Subtitles, GBase GTM`);
});