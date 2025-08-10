function analyzeUserUsage(users, productId = null) {
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
  const stats = {
    totalBots: 0,
    totalMessages: 0,
    totalStorage: 0,
    averageBots: 0,
    averageMessages: 0,
    averageStorage: 0,
    botDistribution: {},
    messageDistribution: {},
    storageDistribution: {},
    heavyUsers: [],
    lightUsers: []
  };
  
  if (!filteredUsers || filteredUsers.length === 0) {
    return stats;
  }
  
  // 计算总数
  filteredUsers.forEach(user => {
    stats.totalBots += user.botCount || 0;
    stats.totalMessages += user.messageCount || 0;
    stats.totalStorage += user.storageUsed || 0;
  });
  
  // 计算平均值
  stats.averageBots = (stats.totalBots / filteredUsers.length).toFixed(2);
  stats.averageMessages = (stats.totalMessages / filteredUsers.length).toFixed(2);
  stats.averageStorage = (stats.totalStorage / filteredUsers.length).toFixed(2);
  
  // Bot数量分布
  const botRanges = {
    '0': 0,
    '1-5': 0,
    '6-10': 0,
    '11-20': 0,
    '21-50': 0,
    '50+': 0
  };
  
  // 消息数量分布
  const messageRanges = {
    '0': 0,
    '1-100': 0,
    '101-1000': 0,
    '1001-5000': 0,
    '5001-10000': 0,
    '10000+': 0
  };
  
  // 存储使用分布（MB）
  const storageRanges = {
    '0': 0,
    '1-100MB': 0,
    '101-500MB': 0,
    '501MB-1GB': 0,
    '1GB-5GB': 0,
    '5GB+': 0
  };
  
  filteredUsers.forEach(user => {
    const botCount = user.botCount || 0;
    const messageCount = user.messageCount || 0;
    const storageUsed = user.storageUsed || 0; // 假设以MB为单位
    
    // Bot分布
    if (botCount === 0) botRanges['0']++;
    else if (botCount <= 5) botRanges['1-5']++;
    else if (botCount <= 10) botRanges['6-10']++;
    else if (botCount <= 20) botRanges['11-20']++;
    else if (botCount <= 50) botRanges['21-50']++;
    else botRanges['50+']++;
    
    // 消息分布
    if (messageCount === 0) messageRanges['0']++;
    else if (messageCount <= 100) messageRanges['1-100']++;
    else if (messageCount <= 1000) messageRanges['101-1000']++;
    else if (messageCount <= 5000) messageRanges['1001-5000']++;
    else if (messageCount <= 10000) messageRanges['5001-10000']++;
    else messageRanges['10000+']++;
    
    // 存储分布
    if (storageUsed === 0) storageRanges['0']++;
    else if (storageUsed <= 100) storageRanges['1-100MB']++;
    else if (storageUsed <= 500) storageRanges['101-500MB']++;
    else if (storageUsed <= 1024) storageRanges['501MB-1GB']++;
    else if (storageUsed <= 5120) storageRanges['1GB-5GB']++;
    else storageRanges['5GB+']++;
  });
  
  stats.botDistribution = botRanges;
  stats.messageDistribution = messageRanges;
  stats.storageDistribution = storageRanges;
  
  // 识别重度用户和轻度用户
  const sortedByUsage = filteredUsers.sort((a, b) => {
    const aScore = (a.botCount || 0) * 10 + (a.messageCount || 0) / 100 + (a.storageUsed || 0) / 1000;
    const bScore = (b.botCount || 0) * 10 + (b.messageCount || 0) / 100 + (b.storageUsed || 0) / 1000;
    return bScore - aScore;
  });
  
  const topPercentile = Math.ceil(filteredUsers.length * 0.1); // 前10%为重度用户
  const bottomPercentile = Math.ceil(filteredUsers.length * 0.3); // 后30%为轻度用户
  
  stats.heavyUsers = sortedByUsage.slice(0, topPercentile).map(user => ({
    id: user.id || user._id,
    email: user.email,
    botCount: user.botCount || 0,
    messageCount: user.messageCount || 0,
    storageUsed: user.storageUsed || 0
  }));
  
  stats.lightUsers = sortedByUsage.slice(-bottomPercentile).map(user => ({
    id: user.id || user._id,
    email: user.email,
    botCount: user.botCount || 0,
    messageCount: user.messageCount || 0,
    storageUsed: user.storageUsed || 0
  }));
  
  return stats;
}

function getUserUsageByType(users, userTypeClassifier) {
  const usageByType = {
    personal: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 },
    enterprise: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 },
    education: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 },
    government: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 },
    nonprofit: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 },
    unknown: { users: 0, totalBots: 0, totalMessages: 0, totalStorage: 0 }
  };
  
  users.forEach(user => {
    const userType = userTypeClassifier(user.email);
    const typeStats = usageByType[userType];
    
    typeStats.users++;
    typeStats.totalBots += user.botCount || 0;
    typeStats.totalMessages += user.messageCount || 0;
    typeStats.totalStorage += user.storageUsed || 0;
  });
  
  // 计算平均值
  Object.keys(usageByType).forEach(type => {
    const typeStats = usageByType[type];
    if (typeStats.users > 0) {
      typeStats.avgBots = (typeStats.totalBots / typeStats.users).toFixed(2);
      typeStats.avgMessages = (typeStats.totalMessages / typeStats.users).toFixed(2);
      typeStats.avgStorage = (typeStats.totalStorage / typeStats.users).toFixed(2);
    } else {
      typeStats.avgBots = 0;
      typeStats.avgMessages = 0;
      typeStats.avgStorage = 0;
    }
  });
  
  return usageByType;
}

function getUsageTrends(userHistoryData) {
  // 这个函数假设有历史数据来分析趋势
  // userHistoryData 应该是包含不同时间点用户使用数据的数组
  const trends = {
    botGrowth: [],
    messageGrowth: [],
    storageGrowth: []
  };
  
  if (!userHistoryData || userHistoryData.length === 0) {
    return trends;
  }
  
  userHistoryData.forEach(snapshot => {
    const totalBots = snapshot.users.reduce((sum, user) => sum + (user.botCount || 0), 0);
    const totalMessages = snapshot.users.reduce((sum, user) => sum + (user.messageCount || 0), 0);
    const totalStorage = snapshot.users.reduce((sum, user) => sum + (user.storageUsed || 0), 0);
    
    trends.botGrowth.push({
      date: snapshot.date,
      value: totalBots
    });
    
    trends.messageGrowth.push({
      date: snapshot.date,
      value: totalMessages
    });
    
    trends.storageGrowth.push({
      date: snapshot.date,
      value: totalStorage
    });
  });
  
  return trends;
}

module.exports = {
  analyzeUserUsage,
  getUserUsageByType,
  getUsageTrends
};