const { classifyUserByEmail } = require('./userTypeClassifier');

// 搜索个人用户
function searchUsers(users, query, productId = null) {
  if (!query || !query.trim()) {
    return [];
  }

  const searchQuery = query.toLowerCase().trim();
  let filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;

  // 按邮箱地址和ID搜索
  const results = filteredUsers.filter(user => {
    return (
      user.email.toLowerCase().includes(searchQuery) ||
      user.id.toString().includes(searchQuery)
    );
  });

  // 按相关性排序（完全匹配优先）
  return results.sort((a, b) => {
    const aEmailMatch = a.email.toLowerCase() === searchQuery;
    const bEmailMatch = b.email.toLowerCase() === searchQuery;
    const aIdMatch = a.id.toString() === searchQuery;
    const bIdMatch = b.id.toString() === searchQuery;

    if ((aEmailMatch || aIdMatch) && !(bEmailMatch || bIdMatch)) return -1;
    if ((bEmailMatch || bIdMatch) && !(aEmailMatch || aIdMatch)) return 1;
    
    // 按邮箱字母序排序
    return a.email.localeCompare(b.email);
  });
}

// 获取企业列表
function getEnterprises(users, productId = null) {
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;

  const enterpriseMap = {};
  
  filteredUsers.forEach(user => {
    const userType = classifyUserByEmail(user.email);
    
    // 只统计企业用户
    if (userType === 'enterprise') {
      const domain = user.email.split('@')[1];
      
      if (!enterpriseMap[domain]) {
        enterpriseMap[domain] = {
          domain: domain,
          userCount: 0,
          totalBots: 0,
          totalMessages: 0,
          totalStorage: 0,
          users: []
        };
      }
      
      enterpriseMap[domain].userCount++;
      enterpriseMap[domain].totalBots += user.botCount || 0;
      enterpriseMap[domain].totalMessages += user.messageCount || 0;
      enterpriseMap[domain].totalStorage += user.storageUsed || 0;
      enterpriseMap[domain].users.push(user);
    }
  });

  // 转换为数组并按用户数量排序
  return Object.values(enterpriseMap).sort((a, b) => b.userCount - a.userCount);
}

// 获取企业成员
function getEnterpriseMembers(users, enterpriseDomain, productId = null) {
  if (!enterpriseDomain) {
    return [];
  }

  let filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;

  // 筛选该企业域名的用户
  const members = filteredUsers.filter(user => {
    const domain = user.email.split('@')[1];
    return domain === enterpriseDomain;
  });

  // 按注册时间排序（最新的在前）
  return members.sort((a, b) => {
    const dateA = new Date(a.registeredTime);
    const dateB = new Date(b.registeredTime);
    return dateB - dateA;
  });
}

// 获取用户详细信息
function getUserDetails(users, userId, productId = null) {
  let filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;

  const user = filteredUsers.find(u => u.id.toString() === userId.toString());
  
  if (!user) {
    return null;
  }

  // 增强用户信息
  const userType = classifyUserByEmail(user.email);
  const domain = user.email.split('@')[1];
  
  // 如果是企业用户，获取同企业的其他用户
  let colleagues = [];
  if (userType === 'enterprise') {
    colleagues = getEnterpriseMembers(users, domain, productId)
      .filter(colleague => colleague.id !== user.id)
      .slice(0, 5); // 只显示前5个同事
  }

  return {
    ...user,
    userType: userType,
    domain: domain,
    colleagues: colleagues,
    stats: {
      botCount: user.botCount || 0,
      messageCount: user.messageCount || 0,
      storageUsed: user.storageUsed || 0,
      // 计算活跃度（天数）
      daysSinceRegistration: Math.floor((new Date() - new Date(user.registeredTime)) / (1000 * 60 * 60 * 24)),
      daysSinceLastActive: Math.floor((new Date() - new Date(user.lastActiveTime)) / (1000 * 60 * 60 * 24))
    }
  };
}

// 获取企业统计信息
function getEnterpriseStats(users, enterpriseDomain, productId = null) {
  const members = getEnterpriseMembers(users, enterpriseDomain, productId);
  
  if (members.length === 0) {
    return null;
  }

  const totalBots = members.reduce((sum, user) => sum + (user.botCount || 0), 0);
  const totalMessages = members.reduce((sum, user) => sum + (user.messageCount || 0), 0);
  const totalStorage = members.reduce((sum, user) => sum + (user.storageUsed || 0), 0);
  
  // 活跃用户（7天内活跃）
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const activeUsers = members.filter(user => {
    const lastActive = new Date(user.lastActiveTime);
    return lastActive >= sevenDaysAgo;
  });

  // 新用户（30天内注册）
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const newUsers = members.filter(user => {
    const registered = new Date(user.registeredTime);
    return registered >= thirtyDaysAgo;
  });

  // 找出重度使用者（Bot数量或消息数量在前20%）
  const sortedByUsage = members.sort((a, b) => {
    const aUsage = (a.botCount || 0) + (a.messageCount || 0) / 100;
    const bUsage = (b.botCount || 0) + (b.messageCount || 0) / 100;
    return bUsage - aUsage;
  });
  const heavyUsers = sortedByUsage.slice(0, Math.ceil(members.length * 0.2));

  return {
    domain: enterpriseDomain,
    totalMembers: members.length,
    activeMembers: activeUsers.length,
    newMembers: newUsers.length,
    totalBots: totalBots,
    totalMessages: totalMessages,
    totalStorage: totalStorage,
    averageBots: (totalBots / members.length).toFixed(2),
    averageMessages: (totalMessages / members.length).toFixed(2),
    averageStorage: (totalStorage / members.length).toFixed(2),
    heavyUsers: heavyUsers.slice(0, 3), // 前3名重度用户
    activityRate: ((activeUsers.length / members.length) * 100).toFixed(1),
    members: members
  };
}

module.exports = {
  searchUsers,
  getEnterprises,
  getEnterpriseMembers,
  getUserDetails,
  getEnterpriseStats
};