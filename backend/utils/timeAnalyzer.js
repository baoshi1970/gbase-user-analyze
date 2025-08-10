const moment = require('moment');

function getTimeWindows(customWindow = null) {
  const now = moment();
  
  const windows = {
    today: {
      start: now.clone().startOf('day'),
      end: now.clone().endOf('day')
    },
    yesterday: {
      start: now.clone().subtract(1, 'day').startOf('day'),
      end: now.clone().subtract(1, 'day').endOf('day')
    },
    last7days: {
      start: now.clone().subtract(7, 'days').startOf('day'),
      end: now.clone().endOf('day')
    },
    last30days: {
      start: now.clone().subtract(30, 'days').startOf('day'),
      end: now.clone().endOf('day')
    },
    last90days: {
      start: now.clone().subtract(90, 'days').startOf('day'),
      end: now.clone().endOf('day')
    },
    thisMonth: {
      start: now.clone().startOf('month'),
      end: now.clone().endOf('month')
    },
    lastMonth: {
      start: now.clone().subtract(1, 'month').startOf('month'),
      end: now.clone().subtract(1, 'month').endOf('month')
    },
    thisYear: {
      start: now.clone().startOf('year'),
      end: now.clone().endOf('year')
    },
    lastYear: {
      start: now.clone().subtract(1, 'year').startOf('year'),
      end: now.clone().subtract(1, 'year').endOf('year')
    }
  };

  // 如果提供了自定义时间窗口，添加到窗口列表中
  if (customWindow && customWindow.startDate && customWindow.endDate) {
    windows.custom = {
      start: moment(customWindow.startDate).startOf('day'),
      end: moment(customWindow.endDate).endOf('day')
    };
  }

  return windows;
}

function getActiveUsersInWindow(users, windowStart, windowEnd, productId = null) {
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
    
  return filteredUsers.filter(user => {
    const lastActive = moment(user.lastActiveTime);
    return lastActive.isBetween(windowStart, windowEnd, null, '[]');
  });
}

function getRegisteredUsersInWindow(users, windowStart, windowEnd, productId = null) {
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
    
  return filteredUsers.filter(user => {
    const registered = moment(user.registeredTime);
    return registered.isBetween(windowStart, windowEnd, null, '[]');
  });
}

function getUserActivityStats(users, productId = null, timeWindow = null, customWindow = null) {
  const windows = getTimeWindows(customWindow);
  const stats = {};
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
  
  // 如果指定了特定时间窗口，只计算该窗口的统计
  if (timeWindow && windows[timeWindow]) {
    const window = windows[timeWindow];
    const activeUsers = getActiveUsersInWindow(users, window.start, window.end, productId);
    const newUsers = getRegisteredUsersInWindow(users, window.start, window.end, productId);
    
    stats[timeWindow] = {
      activeUsers: activeUsers.length,
      newUsers: newUsers.length,
      activeUserIds: activeUsers.map(u => u.id || u._id),
      newUserIds: newUsers.map(u => u.id || u._id),
      windowStart: window.start.format('YYYY-MM-DD'),
      windowEnd: window.end.format('YYYY-MM-DD')
    };
  } else {
    // 计算所有时间窗口的统计
    Object.keys(windows).forEach(windowName => {
      const window = windows[windowName];
      const activeUsers = getActiveUsersInWindow(users, window.start, window.end, productId);
      const newUsers = getRegisteredUsersInWindow(users, window.start, window.end, productId);
      
      stats[windowName] = {
        activeUsers: activeUsers.length,
        newUsers: newUsers.length,
        activeUserIds: activeUsers.map(u => u.id || u._id),
        newUserIds: newUsers.map(u => u.id || u._id),
        windowStart: window.start.format('YYYY-MM-DD'),
        windowEnd: window.end.format('YYYY-MM-DD')
      };
    });
  }
  
  // 总体统计
  stats.total = {
    totalUsers: filteredUsers.length,
    totalActive: filteredUsers.filter(u => u.lastActiveTime).length
  };
  
  return stats;
}

function getUserRetentionStats(users) {
  const now = moment();
  const retention = {
    day1: 0,   // 注册第二天还活跃
    day7: 0,   // 注册第七天还活跃
    day30: 0   // 注册第三十天还活跃
  };
  
  users.forEach(user => {
    const registered = moment(user.registeredTime);
    const lastActive = moment(user.lastActiveTime);
    
    if (!registered.isValid() || !lastActive.isValid()) return;
    
    const daysSinceRegistration = now.diff(registered, 'days');
    const daysSinceLastActive = now.diff(lastActive, 'days');
    
    // 至少注册1天的用户
    if (daysSinceRegistration >= 1 && daysSinceLastActive <= 1) {
      retention.day1++;
    }
    
    // 至少注册7天的用户
    if (daysSinceRegistration >= 7 && daysSinceLastActive <= 7) {
      retention.day7++;
    }
    
    // 至少注册30天的用户
    if (daysSinceRegistration >= 30 && daysSinceLastActive <= 30) {
      retention.day30++;
    }
  });
  
  const eligibleUsers = {
    day1: users.filter(u => moment().diff(moment(u.registeredTime), 'days') >= 1).length,
    day7: users.filter(u => moment().diff(moment(u.registeredTime), 'days') >= 7).length,
    day30: users.filter(u => moment().diff(moment(u.registeredTime), 'days') >= 30).length
  };
  
  return {
    retention: {
      day1: eligibleUsers.day1 > 0 ? (retention.day1 / eligibleUsers.day1 * 100).toFixed(2) : 0,
      day7: eligibleUsers.day7 > 0 ? (retention.day7 / eligibleUsers.day7 * 100).toFixed(2) : 0,
      day30: eligibleUsers.day30 > 0 ? (retention.day30 / eligibleUsers.day30 * 100).toFixed(2) : 0
    },
    eligibleUsers,
    retainedUsers: retention
  };
}

function getMonthlyTrend(users) {
  const monthlyStats = {};
  
  users.forEach(user => {
    const registered = moment(user.registeredTime);
    if (!registered.isValid()) return;
    
    const monthKey = registered.format('YYYY-MM');
    
    if (!monthlyStats[monthKey]) {
      monthlyStats[monthKey] = {
        month: monthKey,
        newUsers: 0,
        cumulativeUsers: 0
      };
    }
    
    monthlyStats[monthKey].newUsers++;
  });
  
  // 计算累计用户数
  const sortedMonths = Object.keys(monthlyStats).sort();
  let cumulative = 0;
  
  sortedMonths.forEach(month => {
    cumulative += monthlyStats[month].newUsers;
    monthlyStats[month].cumulativeUsers = cumulative;
  });
  
  return Object.values(monthlyStats);
}

module.exports = {
  getTimeWindows,
  getActiveUsersInWindow,
  getRegisteredUsersInWindow,
  getUserActivityStats,
  getUserRetentionStats,
  getMonthlyTrend
};