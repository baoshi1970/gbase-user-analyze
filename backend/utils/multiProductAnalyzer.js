const { classifyUserByEmail, getUserTypeDistribution } = require('./userTypeClassifier');
const { getUserActivityStats } = require('./timeAnalyzer');
const { analyzeUserUsage } = require('./usageAnalyzer');
const { getAllProducts, getProductById } = require('../models/productModel');

// 获取多产品概览数据
function getMultiProductOverview(users) {
  const products = getAllProducts();
  const overview = {
    totalUsers: users.length,
    totalProducts: products.length,
    productStats: {},
    crossProductStats: {
      sharedUsers: 0,
      totalUniqueUsers: 0,
      avgProductsPerUser: 0
    }
  };

  // 为每个产品生成统计数据
  products.forEach(product => {
    const productUsers = users.filter(user => user.productId === product.id);
    
    if (productUsers.length > 0) {
      const userTypes = getUserTypeDistribution(users, product.id);
      const activity = getUserActivityStats(users, product.id);
      const usage = analyzeUserUsage(users, product.id);

      overview.productStats[product.id] = {
        name: product.displayName,
        color: product.color,
        totalUsers: productUsers.length,
        activeUsers: {
          today: activity.today?.activeUsers || 0,
          last7days: activity.last7days?.activeUsers || 0,
          last30days: activity.last30days?.activeUsers || 0
        },
        userTypes: userTypes,
        usage: {
          totalBots: usage.totalBots,
          totalMessages: usage.totalMessages,
          totalStorage: usage.totalStorage,
          averageBots: usage.averageBots,
          averageMessages: usage.averageMessages,
          averageStorage: usage.averageStorage
        }
      };
    } else {
      overview.productStats[product.id] = {
        name: product.displayName,
        color: product.color,
        totalUsers: 0,
        activeUsers: { today: 0, last7days: 0, last30days: 0 },
        userTypes: {},
        usage: {
          totalBots: 0, totalMessages: 0, totalStorage: 0,
          averageBots: 0, averageMessages: 0, averageStorage: 0
        }
      };
    }
  });

  // 计算跨产品用户统计
  const userEmailMap = {};
  users.forEach(user => {
    if (!userEmailMap[user.email]) {
      userEmailMap[user.email] = [];
    }
    userEmailMap[user.email].push(user.productId);
  });

  const uniqueUsers = Object.keys(userEmailMap);
  const sharedUsers = uniqueUsers.filter(email => userEmailMap[email].length > 1);

  overview.crossProductStats.totalUniqueUsers = uniqueUsers.length;
  overview.crossProductStats.sharedUsers = sharedUsers.length;
  overview.crossProductStats.avgProductsPerUser = users.length > 0 ? 
    (users.length / uniqueUsers.length).toFixed(2) : 0;

  return overview;
}

// 获取产品对比数据
function getProductComparison(users, compareProductIds) {
  const comparison = {};
  
  compareProductIds.forEach(productId => {
    const product = getProductById(productId);
    if (!product) return;

    const productUsers = users.filter(user => user.productId === productId);
    const userTypes = getUserTypeDistribution(users, productId);
    const activity = getUserActivityStats(users, productId);
    const usage = analyzeUserUsage(users, productId);

    comparison[productId] = {
      product: product,
      metrics: {
        totalUsers: productUsers.length,
        activeUsers: activity.last30days?.activeUsers || 0,
        userGrowth: activity.thisMonth?.newUsers || 0,
        totalBots: usage.totalBots,
        totalMessages: usage.totalMessages,
        totalStorage: usage.totalStorage,
        avgBotsPerUser: usage.averageBots,
        avgMessagesPerUser: usage.averageMessages,
        avgStoragePerUser: usage.averageStorage
      },
      userTypes: userTypes
    };
  });

  return comparison;
}

// 获取用户重叠分析
function getUserOverlapAnalysis(users) {
  const userEmailMap = {};
  const productPairs = {};

  // 构建用户-产品映射
  users.forEach(user => {
    if (!userEmailMap[user.email]) {
      userEmailMap[user.email] = [];
    }
    userEmailMap[user.email].push(user.productId);
  });

  // 分析产品间用户重叠
  const products = getAllProducts();
  products.forEach(productA => {
    products.forEach(productB => {
      if (productA.id !== productB.id) {
        const pairKey = [productA.id, productB.id].sort().join('-');
        if (!productPairs[pairKey]) {
          const overlap = Object.values(userEmailMap).filter(productIds => 
            productIds.includes(productA.id) && productIds.includes(productB.id)
          ).length;

          productPairs[pairKey] = {
            productA: productA.displayName,
            productB: productB.displayName,
            overlapUsers: overlap,
            productAUsers: users.filter(u => u.productId === productA.id).length,
            productBUsers: users.filter(u => u.productId === productB.id).length
          };
        }
      }
    });
  });

  return Object.values(productPairs);
}

// 获取产品健康度评分
function getProductHealthScores(users) {
  const products = getAllProducts();
  const healthScores = {};

  products.forEach(product => {
    const productUsers = users.filter(user => user.productId === product.id);
    const activity = getUserActivityStats(users, product.id);
    const usage = analyzeUserUsage(users, product.id);

    // 计算健康度指标
    const totalUsers = productUsers.length;
    const activeUsers = activity.last30days?.activeUsers || 0;
    const newUsers = activity.thisMonth?.newUsers || 0;
    const avgUsage = (usage.totalBots + usage.totalMessages / 100) / Math.max(totalUsers, 1);

    // 健康度评分 (0-100)
    let healthScore = 0;
    if (totalUsers > 0) {
      const activityScore = (activeUsers / totalUsers) * 40; // 活跃度权重40%
      const growthScore = Math.min((newUsers / totalUsers) * 100, 1) * 30; // 增长权重30%
      const usageScore = Math.min(avgUsage / 10, 1) * 30; // 使用度权重30%
      
      healthScore = activityScore + growthScore + usageScore;
    }

    healthScores[product.id] = {
      productName: product.displayName,
      score: Math.round(healthScore),
      metrics: {
        totalUsers,
        activeUsers,
        newUsers,
        activityRate: totalUsers > 0 ? ((activeUsers / totalUsers) * 100).toFixed(1) : 0,
        growthRate: totalUsers > 0 ? ((newUsers / totalUsers) * 100).toFixed(1) : 0,
        avgUsageScore: avgUsage.toFixed(2)
      }
    };
  });

  return healthScores;
}

module.exports = {
  getMultiProductOverview,
  getProductComparison,
  getUserOverlapAnalysis,
  getProductHealthScores
};