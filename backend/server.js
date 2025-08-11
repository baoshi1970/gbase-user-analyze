const express = require('express');
const cors = require('cors');
require('dotenv').config();

// 安全和认证中间件
const { authenticateToken, requireRole, login, getCurrentUser } = require('./middleware/auth');
const { rateLimits, helmetConfig, validateInput, logSuspiciousActivity } = require('./middleware/security');

// 数据服务
const dataService = require('./services/dataService');

const { classifyUserByEmail, getUserTypeDistribution } = require('./utils/userTypeClassifier');
const { getUserActivityStats, getUserRetentionStats, getMonthlyTrend } = require('./utils/timeAnalyzer');
const { analyzeUserUsage, getUserUsageByType } = require('./utils/usageAnalyzer');
const { getAllProducts, getProductById, getAllCategories } = require('./models/productModel');
const { 
  getMultiProductOverview, 
  getProductComparison, 
  getUserOverlapAnalysis,
  getProductHealthScores 
} = require('./utils/multiProductAnalyzer');
const { 
  searchUsers, 
  getEnterprises, 
  getEnterpriseMembers, 
  getUserDetails, 
  getEnterpriseStats 
} = require('./utils/userSearcher');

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

// 示例多产品用户数据
let sampleUsers = [
  // GBase用户
  {
    id: 1,
    email: 'user1@gmail.com',
    productId: 'gbase',
    registeredTime: '2024-01-15',
    lastActiveTime: '2024-08-09',
    botCount: 3,
    messageCount: 1250,
    storageUsed: 150
  },
  {
    id: 2,
    email: 'student@university.edu',
    productId: 'gbase',
    registeredTime: '2024-02-20',
    lastActiveTime: '2024-08-08',
    botCount: 2,
    messageCount: 890,
    storageUsed: 75
  },
  {
    id: 3,
    email: 'admin@company.com',
    productId: 'gbase',
    registeredTime: '2024-03-10',
    lastActiveTime: '2024-08-10',
    botCount: 15,
    messageCount: 5670,
    storageUsed: 2048
  },
  
  // GBaseSupport用户
  {
    id: 4,
    email: 'support1@company.com',
    productId: 'gbase-support',
    registeredTime: '2024-03-15',
    lastActiveTime: '2024-08-09',
    botCount: 0,
    messageCount: 450,
    storageUsed: 20,
    ticketCount: 45,
    responseTime: 2.5,
    satisfactionScore: 4.2
  },
  {
    id: 5,
    email: 'admin@company.com', // 同一用户使用多个产品
    productId: 'gbase-support',
    registeredTime: '2024-03-12',
    lastActiveTime: '2024-08-08',
    botCount: 0,
    messageCount: 1200,
    storageUsed: 50,
    ticketCount: 120,
    responseTime: 1.8,
    satisfactionScore: 4.5
  },
  
  // Felo Subtitles用户
  {
    id: 6,
    email: 'creator@media.com',
    productId: 'felo-subtitles',
    registeredTime: '2024-04-01',
    lastActiveTime: '2024-08-10',
    botCount: 0,
    messageCount: 0,
    storageUsed: 500,
    subtitleCount: 25,
    translationCount: 15,
    exportCount: 40
  },
  {
    id: 7,
    email: 'user1@gmail.com', // 同一用户使用多个产品
    productId: 'felo-subtitles',
    registeredTime: '2024-04-10',
    lastActiveTime: '2024-08-07',
    botCount: 0,
    messageCount: 0,
    storageUsed: 200,
    subtitleCount: 8,
    translationCount: 5,
    exportCount: 13
  },
  
  // GBaseGTM用户
  {
    id: 8,
    email: 'marketing@startup.com',
    productId: 'gbase-gtm',
    registeredTime: '2024-05-15',
    lastActiveTime: '2024-08-09',
    botCount: 0,
    messageCount: 300,
    storageUsed: 100,
    campaignCount: 12,
    leadCount: 85,
    conversionRate: 15.2,
    roi: 3.4
  },
  {
    id: 9,
    email: 'contact@gov.cn',
    productId: 'gbase-gtm',
    registeredTime: '2024-06-01',
    lastActiveTime: '2024-07-30',
    botCount: 0,
    messageCount: 150,
    storageUsed: 30,
    campaignCount: 3,
    leadCount: 25,
    conversionRate: 8.0,
    roi: 2.1
  }
];

// 初始化数据服务
dataService.initialize().then(() => {
  console.log('📊 数据服务初始化完成');
}).catch(err => {
  console.error('❌ 数据服务初始化失败:', err);
});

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

// ========== 认证API ==========
// 登录
app.post('/api/auth/login', rateLimits.auth, login);

// 获取当前用户信息
app.get('/api/auth/me', authenticateToken, getCurrentUser);

// API路由

// ========== 产品管理API ==========
// 获取所有产品列表
app.get('/api/products', authenticateToken, (req, res) => {
  try {
    const products = getAllProducts();
    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取产品分类
app.get('/api/product-categories', authenticateToken, (req, res) => {
  try {
    const categories = getAllCategories();
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取可用时间窗口
app.get('/api/time-windows', authenticateToken, (req, res) => {
  try {
    const timeWindows = [
      { 
        id: 'today', 
        label: '今日', 
        description: '今天的数据',
        icon: '📅'
      },
      { 
        id: 'yesterday', 
        label: '昨日', 
        description: '昨天的数据',
        icon: '📆'
      },
      { 
        id: 'last7days', 
        label: '最近7天', 
        description: '过去7天的数据',
        icon: '📊'
      },
      { 
        id: 'last30days', 
        label: '最近30天', 
        description: '过去30天的数据',
        icon: '📈'
      },
      { 
        id: 'last90days', 
        label: '最近90天', 
        description: '过去3个月的数据',
        icon: '📉'
      },
      { 
        id: 'thisMonth', 
        label: '本月', 
        description: '当前月份的数据',
        icon: '🗓️'
      },
      { 
        id: 'lastMonth', 
        label: '上月', 
        description: '上个月的数据',
        icon: '📋'
      },
      { 
        id: 'thisYear', 
        label: '本年', 
        description: '当前年份的数据',
        icon: '📚'
      },
      { 
        id: 'lastYear', 
        label: '去年', 
        description: '上一年的数据',
        icon: '📖'
      },
      { 
        id: 'custom', 
        label: '自定义', 
        description: '选择自定义时间范围',
        icon: '⚙️'
      }
    ];
    
    res.json({
      success: true,
      data: timeWindows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ========== 多产品分析API ==========
// 获取多产品概览
app.get('/api/multi-product-overview', authenticateToken, requireRole(['admin', 'analyst']), (req, res) => {
  try {
    const overview = getMultiProductOverview(sampleUsers);
    res.json({
      success: true,
      data: overview
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取产品对比数据
app.get('/api/product-comparison', authenticateToken, requireRole(['admin', 'analyst']), validateInput.productId, (req, res) => {
  try {
    const productIds = req.query.products ? req.query.products.split(',') : [];
    const comparison = getProductComparison(sampleUsers, productIds);
    res.json({
      success: true,
      data: comparison
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户重叠分析
app.get('/api/user-overlap', authenticateToken, requireRole(['admin', 'analyst']), (req, res) => {
  try {
    const overlap = getUserOverlapAnalysis(sampleUsers);
    res.json({
      success: true,
      data: overlap
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取产品健康度评分
app.get('/api/product-health', authenticateToken, requireRole(['admin', 'analyst']), (req, res) => {
  try {
    const healthScores = getProductHealthScores(sampleUsers);
    res.json({
      success: true,
      data: healthScores
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ========== 单产品分析API（支持产品过滤）==========
// 获取用户类型分布
app.get('/api/user-types', authenticateToken, validateInput.productId, (req, res) => {
  try {
    const productId = req.query.product;
    const distribution = getUserTypeDistribution(sampleUsers, productId);
    res.json({
      success: true,
      data: distribution,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户活跃度统计
app.get('/api/user-activity', authenticateToken, validateInput.productId, (req, res) => {
  try {
    const productId = req.query.product;
    const timeWindow = req.query.timeWindow;
    const customStartDate = req.query.startDate;
    const customEndDate = req.query.endDate;
    
    let customWindow = null;
    if (timeWindow === 'custom' && customStartDate && customEndDate) {
      customWindow = { startDate: customStartDate, endDate: customEndDate };
    }
    
    const activityStats = getUserActivityStats(sampleUsers, productId, timeWindow, customWindow);
    res.json({
      success: true,
      data: activityStats,
      product: productId ? getProductById(productId) : null,
      timeWindow: timeWindow || 'all',
      customWindow: customWindow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户留存统计
app.get('/api/user-retention', (req, res) => {
  try {
    const productId = req.query.product;
    const filteredUsers = productId ? 
      sampleUsers.filter(user => user.productId === productId) : 
      sampleUsers;
    const retentionStats = getUserRetentionStats(filteredUsers);
    res.json({
      success: true,
      data: retentionStats,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户使用情况分析
app.get('/api/user-usage', (req, res) => {
  try {
    const productId = req.query.product;
    const usageStats = analyzeUserUsage(sampleUsers, productId);
    res.json({
      success: true,
      data: usageStats,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取按用户类型的使用情况
app.get('/api/usage-by-type', (req, res) => {
  try {
    const productId = req.query.product;
    const filteredUsers = productId ? 
      sampleUsers.filter(user => user.productId === productId) : 
      sampleUsers;
    const usageByType = getUserUsageByType(filteredUsers, classifyUserByEmail);
    res.json({
      success: true,
      data: usageByType,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取月度趋势
app.get('/api/monthly-trend', (req, res) => {
  try {
    const productId = req.query.product;
    const filteredUsers = productId ? 
      sampleUsers.filter(user => user.productId === productId) : 
      sampleUsers;
    const monthlyTrend = getMonthlyTrend(filteredUsers);
    res.json({
      success: true,
      data: monthlyTrend,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取总体概览（支持产品过滤）
app.get('/api/overview', (req, res) => {
  try {
    const productId = req.query.product;
    
    if (productId) {
      // 单产品概览
      const userTypes = getUserTypeDistribution(sampleUsers, productId);
      const activity = getUserActivityStats(sampleUsers, productId);
      const usage = analyzeUserUsage(sampleUsers, productId);
      const filteredUsers = sampleUsers.filter(user => user.productId === productId);
      
      const overview = {
        productId: productId,
        product: getProductById(productId),
        totalUsers: filteredUsers.length,
        userTypes: userTypes,
        activity: {
          activeToday: activity.today?.activeUsers || 0,
          activeLast7Days: activity.last7days?.activeUsers || 0,
          activeLast30Days: activity.last30days?.activeUsers || 0
        },
        usage: {
          totalBots: usage.totalBots,
          totalMessages: usage.totalMessages,
          totalStorage: usage.totalStorage,
          averageBots: usage.averageBots,
          averageMessages: usage.averageMessages,
          averageStorage: usage.averageStorage
        }
      };
      
      res.json({
        success: true,
        data: overview
      });
    } else {
      // 多产品概览
      const multiProductOverview = getMultiProductOverview(sampleUsers);
      res.json({
        success: true,
        data: multiProductOverview
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 添加用户数据（用于测试）
app.post('/api/users', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const newUser = {
      id: sampleUsers.length + 1,
      ...req.body
    };
    sampleUsers.push(newUser);
    
    res.json({
      success: true,
      data: newUser,
      message: 'User added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 批量导入用户日志
app.post('/api/users/import', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    const { users } = req.body;
    
    if (!users || !Array.isArray(users) || users.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid input: users array is required'
      });
    }

    // 验证必需字段
    const requiredFields = ['user_id', 'name', 'email', 'created_at', 'last_login'];
    const invalidUsers = [];
    const validUsers = [];

    users.forEach((user, index) => {
      const missingFields = requiredFields.filter(field => !user[field]);
      
      if (missingFields.length > 0) {
        invalidUsers.push({
          row: index + 1,
          user,
          missingFields
        });
      } else {
        // 验证邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(user.email)) {
          invalidUsers.push({
            row: index + 1,
            user,
            error: 'Invalid email format'
          });
        } else {
          validUsers.push(user);
        }
      }
    });

    if (invalidUsers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        invalidUsers,
        message: `${invalidUsers.length} users failed validation`
      });
    }

    // 处理有效用户数据
    let importedCount = 0;
    let skippedCount = 0;
    const importResults = [];

    validUsers.forEach(userLog => {
      // 检查是否已存在相同user_id的用户
      const existingUserIndex = sampleUsers.findIndex(u => u.email === userLog.email);
      
      if (existingUserIndex !== -1) {
        // 更新现有用户的登录信息
        sampleUsers[existingUserIndex] = {
          ...sampleUsers[existingUserIndex],
          name: userLog.name,
          registeredTime: userLog.created_at,
          lastActiveTime: userLog.last_login
        };
        skippedCount++;
        importResults.push({
          action: 'updated',
          user_id: userLog.user_id,
          email: userLog.email
        });
      } else {
        // 创建新用户（使用指定产品配置或默认）
        const productId = req.body.productId || 'gbase-support'; // 默认分配到GBase Support产品
        const newUser = {
          id: sampleUsers.length + 1,
          name: userLog.name,
          email: userLog.email,
          productId: productId,
          registeredTime: userLog.created_at,
          lastActiveTime: userLog.last_login,
        };

        // 根据产品类型设置默认值
        if (productId === 'gbase-support') {
          Object.assign(newUser, {
            ticketCount: 0,
            responseTime: 0.0,
            satisfactionScore: 0.0,
            resolvedTickets: 0,
            avgResolutionTime: 0.0
          });
        } else if (productId === 'felo-subtitles') {
          Object.assign(newUser, {
            subtitleCount: 0,
            translationCount: 0,
            minutesProcessed: 0,
            languagePairs: 0,
            qualityScore: 0.0
          });
        } else if (productId === 'gbase-gtm') {
          Object.assign(newUser, {
            campaignCount: 0,
            leadCount: 0,
            conversionRate: 0.0,
            roi: 0.0,
            adSpend: 0.0
          });
        } else {
          // 默认 GBase 产品字段
          Object.assign(newUser, {
            botCount: 0,
            messageCount: 0,
            storageUsed: 0,
            campaignCount: 0,
            leadCount: 0,
            conversionRate: 0.0,
            roi: 0.0
          });
        }
        
        sampleUsers.push(newUser);
        importedCount++;
        importResults.push({
          action: 'created',
          user_id: userLog.user_id,
          email: userLog.email
        });
      }
    });

    res.json({
      success: true,
      data: {
        imported: importedCount,
        updated: skippedCount,
        total: validUsers.length,
        results: importResults
      },
      message: `Successfully processed ${validUsers.length} users (${importedCount} new, ${skippedCount} updated)`
    });

  } catch (error) {
    console.error('Import error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during import',
      details: error.message
    });
  }
});

// ========== 用户搜索和详情API ==========
// 搜索个人用户
app.get('/api/search-users', authenticateToken, rateLimits.search, validateInput.searchQuery, validateInput.productId, (req, res) => {
  try {
    const query = req.query.query;
    const productId = req.query.product;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: '搜索关键词不能为空'
      });
    }
    
    const results = searchUsers(sampleUsers, query, productId);
    
    res.json({
      success: true,
      data: results,
      total: results.length,
      query: query,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取企业列表
app.get('/api/enterprises', authenticateToken, validateInput.productId, (req, res) => {
  try {
    const productId = req.query.product;
    const enterprises = getEnterprises(sampleUsers, productId);
    
    res.json({
      success: true,
      data: enterprises,
      total: enterprises.length,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取企业成员
app.get('/api/enterprise-members', authenticateToken, validateInput.productId, (req, res) => {
  try {
    const enterpriseDomain = req.query.enterprise;
    const productId = req.query.product;
    
    if (!enterpriseDomain) {
      return res.status(400).json({
        success: false,
        error: '企业域名不能为空'
      });
    }
    
    const members = getEnterpriseMembers(sampleUsers, enterpriseDomain, productId);
    
    res.json({
      success: true,
      data: members,
      total: members.length,
      enterprise: enterpriseDomain,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取用户详情
app.get('/api/user-details/:userId', authenticateToken, validateInput.userId, (req, res) => {
  try {
    const userId = req.params.userId;
    const productId = req.query.product;
    
    const userDetails = getUserDetails(sampleUsers, userId, productId);
    
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        error: '用户不存在'
      });
    }
    
    res.json({
      success: true,
      data: userDetails,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取企业统计
app.get('/api/enterprise-stats', (req, res) => {
  try {
    const enterpriseDomain = req.query.enterprise;
    const productId = req.query.product;
    
    if (!enterpriseDomain) {
      return res.status(400).json({
        success: false,
        error: '企业域名不能为空'
      });
    }
    
    const stats = getEnterpriseStats(sampleUsers, enterpriseDomain, productId);
    
    if (!stats) {
      return res.status(404).json({
        success: false,
        error: '企业不存在或无数据'
      });
    }
    
    res.json({
      success: true,
      data: stats,
      product: productId ? getProductById(productId) : null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取所有用户数据
app.get('/api/users', authenticateToken, requireRole(['admin']), (req, res) => {
  try {
    res.json({
      success: true,
      data: sampleUsers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 GBase多产品用户分析系统启动成功！`);
  console.log(`📊 服务器运行在端口: ${PORT}`);
  console.log(`🌐 访问地址: http://localhost:${PORT}`);
  console.log(`\n📋 API端点列表:`);
  console.log(`\n🏢 产品管理API:`);
  console.log(`- GET /api/products - 获取所有产品列表`);
  console.log(`- GET /api/product-categories - 获取产品分类`);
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
  console.log(`- GET /api/users - 获取所有用户数据`);
  console.log(`- POST /api/users - 添加用户数据`);
  console.log(`- POST /api/users/import - 批量导入用户日志 (管理员)`);
  console.log(`\n🎯 支持的产品: GBase, GBase Support, Felo Subtitles, GBase GTM`);
  console.log(`📱 前端Dashboard: http://localhost:3000`);
});