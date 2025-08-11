const express = require('express');
const router = express.Router();

const { authenticateToken, requireRole } = require('../middleware/auth');
const { validateInput, rateLimits } = require('../middleware/security');
const dataService = require('../services/dataService');

const { classifyUserByEmail, getUserTypeDistribution } = require('../utils/userTypeClassifier');
const { getUserActivityStats, getUserRetentionStats, getMonthlyTrend } = require('../utils/timeAnalyzer');
const { analyzeUserUsage, getUserUsageByType } = require('../utils/usageAnalyzer');
const { getAllProducts, getProductById, getAllCategories } = require('../models/productModel');
const { 
  getMultiProductOverview, 
  getProductComparison, 
  getUserOverlapAnalysis,
  getProductHealthScores 
} = require('../utils/multiProductAnalyzer');
const { 
  searchUsers, 
  getEnterprises, 
  getEnterpriseMembers, 
  getUserDetails, 
  getEnterpriseStats 
} = require('../utils/userSearcher');

// ========== 产品管理API ==========
// 获取所有产品列表
router.get('/products', authenticateToken, (req, res) => {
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
router.get('/product-categories', authenticateToken, (req, res) => {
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
router.get('/time-windows', authenticateToken, (req, res) => {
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
router.get('/multi-product-overview', authenticateToken, requireRole(['admin', 'analyst']), async (req, res) => {
  try {
    const users = await dataService.getAllUsers();
    const overview = getMultiProductOverview(users);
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
router.get('/product-comparison', authenticateToken, requireRole(['admin', 'analyst']), validateInput.productId, async (req, res) => {
  try {
    const users = await dataService.getAllUsers();
    const productIds = req.query.products ? req.query.products.split(',') : [];
    const comparison = getProductComparison(users, productIds);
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
router.get('/user-overlap', authenticateToken, requireRole(['admin', 'analyst']), async (req, res) => {
  try {
    const users = await dataService.getAllUsers();
    const overlap = getUserOverlapAnalysis(users);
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
router.get('/product-health', authenticateToken, requireRole(['admin', 'analyst']), async (req, res) => {
  try {
    const users = await dataService.getAllUsers();
    const healthScores = getProductHealthScores(users);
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
router.get('/user-types', authenticateToken, validateInput.productId, async (req, res) => {
  try {
    const productId = req.query.product;
    const users = await dataService.getAllUsers(productId);
    const distribution = getUserTypeDistribution(users, productId);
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
router.get('/user-activity', authenticateToken, validateInput.productId, async (req, res) => {
  try {
    const productId = req.query.product;
    const timeWindow = req.query.timeWindow;
    const customStartDate = req.query.startDate;
    const customEndDate = req.query.endDate;
    
    let customWindow = null;
    if (timeWindow === 'custom' && customStartDate && customEndDate) {
      customWindow = { startDate: customStartDate, endDate: customEndDate };
    }
    
    const users = await dataService.getAllUsers(productId);
    const activityStats = getUserActivityStats(users, productId, timeWindow, customWindow);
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
router.get('/user-retention', authenticateToken, async (req, res) => {
  try {
    const productId = req.query.product;
    const users = await dataService.getAllUsers(productId);
    const retentionStats = getUserRetentionStats(users);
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
router.get('/user-usage', authenticateToken, async (req, res) => {
  try {
    const productId = req.query.product;
    const users = await dataService.getAllUsers(productId);
    const usageStats = analyzeUserUsage(users, productId);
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
router.get('/usage-by-type', authenticateToken, async (req, res) => {
  try {
    const productId = req.query.product;
    const users = await dataService.getAllUsers(productId);
    const usageByType = getUserUsageByType(users, classifyUserByEmail);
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
router.get('/monthly-trend', authenticateToken, async (req, res) => {
  try {
    const productId = req.query.product;
    const users = await dataService.getAllUsers(productId);
    const monthlyTrend = getMonthlyTrend(users);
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
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    const productId = req.query.product;
    
    if (productId) {
      // 单产品概览
      const users = await dataService.getAllUsers(productId);
      const userTypes = getUserTypeDistribution(users, productId);
      const activity = getUserActivityStats(users, productId);
      const usage = analyzeUserUsage(users, productId);
      
      const overview = {
        productId: productId,
        product: getProductById(productId),
        totalUsers: users.length,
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
      const users = await dataService.getAllUsers();
      const multiProductOverview = getMultiProductOverview(users);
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

// ========== 用户搜索和详情API ==========
// 搜索个人用户
router.get('/search-users', authenticateToken, rateLimits.search, validateInput.searchQuery, validateInput.productId, async (req, res) => {
  try {
    const query = req.query.query;
    const productId = req.query.product;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: '搜索关键词不能为空'
      });
    }
    
    const results = await dataService.searchUsers(query, productId);
    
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
router.get('/enterprises', authenticateToken, validateInput.productId, async (req, res) => {
  try {
    const productId = req.query.product;
    const enterprises = await dataService.getEnterprises(productId);
    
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
router.get('/enterprise-members', authenticateToken, validateInput.productId, async (req, res) => {
  try {
    const enterpriseDomain = req.query.enterprise;
    const productId = req.query.product;
    
    if (!enterpriseDomain) {
      return res.status(400).json({
        success: false,
        error: '企业域名不能为空'
      });
    }
    
    const users = await dataService.getAllUsers(productId);
    const members = getEnterpriseMembers(users, enterpriseDomain, productId);
    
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
router.get('/user-details/:userId', authenticateToken, validateInput.userId, async (req, res) => {
  try {
    const userId = req.params.userId;
    const productId = req.query.product;
    
    const user = await dataService.getUserById(userId, productId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: '用户不存在'
      });
    }
    
    // 使用原有的getUserDetails逻辑来格式化用户详情
    const users = await dataService.getAllUsers();
    const userDetails = getUserDetails(users, userId, productId);
    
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
router.get('/enterprise-stats', authenticateToken, async (req, res) => {
  try {
    const enterpriseDomain = req.query.enterprise;
    const productId = req.query.product;
    
    if (!enterpriseDomain) {
      return res.status(400).json({
        success: false,
        error: '企业域名不能为空'
      });
    }
    
    const users = await dataService.getAllUsers(productId);
    const stats = getEnterpriseStats(users, enterpriseDomain, productId);
    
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
router.get('/users', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const users = await dataService.getAllUsers();
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 添加用户数据（用于测试）
router.post('/users', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const newUser = await dataService.createUser(req.body);
    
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

module.exports = router;